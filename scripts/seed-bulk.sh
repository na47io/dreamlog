#!/bin/bash
PDS=http://localhost:3000
NUM_USERS=50
NUM_POSTS=1000
COMMENTS_PER_POST=5  # 100 each would take forever, 5 for now

DREAM_TEXTS=(
  "I was flying over a city made entirely of glass and every building reflected a different memory from my childhood"
  "My teeth turned into piano keys and everyone kept trying to play songs on my mouth"
  "I was late for a wedding but the wedding was mine and I was marrying a lamp"
  "All the water in the ocean turned to orange juice and the fish were furious"
  "I could read minds but everyone was just thinking about lunch"
  "I was shrinking slowly and my cat was getting increasingly smug about it"
  "My house had a new room I never noticed before and it was full of versions of me sleeping"
  "I was in a meeting but speaking came out as colors instead of words"
  "Every mirror showed me as a different animal. Bathroom mirror was a raccoon"
  "I was stuck in a time loop but each loop the gravity got slightly weaker"
  "My phone kept autocorrecting everything to prophecies and they were all coming true"
  "I was on a train that only stopped at places from my memories"
  "The moon fell out of the sky and landed in my backyard. It was surprisingly small"
  "I could pause time but only while holding my breath"
  "All my furniture was alive and having a meeting about me behind my back"
  "I was teaching a class but the students were all dogs and they were better students than humans"
  "Rain was falling upwards and everyone acted like this was completely normal"
  "I found a door in my closet that led to last Tuesday"
  "I was a cloud for an entire afternoon. It was the most relaxing experience"
  "My shadow started making its own decisions and had better fashion sense"
  "I was in a restaurant where you order emotions instead of food"
  "The entire city was underwater but we all just went about our day"
  "I could see sound as colors and my alarm clock was the ugliest shade of brown"
  "I was playing hide and seek with someone but the house kept adding rooms"
  "My reflection winked at me and walked away from the mirror"
  "I was a tree and experienced all four seasons in ten minutes"
  "Everyone at work was replaced by very convincing puppets"
  "I could fly but only backwards and nobody found this impressive"
  "The sun set in the wrong direction and nobody else noticed"
  "I was writing an exam but the questions were all about my personal life"
  "My bed was a boat and my bedroom was an ocean of warm milk"
  "I had a conversation with my future self and they were disappointingly normal"
  "All clocks were running at different speeds and nobody could agree what time it was"
  "I was cooking dinner but every ingredient was a different emotion"
  "The sky was a giant screen playing my most embarrassing memories"
  "I could understand what plants were saying and they were mostly gossiping"
  "I was in a library where the books wrote themselves as you read them"
  "My car could fly but only when I wasnt looking at the road"
  "I was a fish but still had to go to work at my regular job"
  "Every time I opened a door it led somewhere completely different"
)

COMMENT_TEXTS=(
  "this is so relatable"
  "i had something similar last week"
  "the weirdness is off the charts"
  "this made me laugh out loud"
  "i need a sequel to this dream"
  "bruh what is your subconscious doing"
  "certified fever dream"
  "this is art"
  "your brain is built different"
  "i want whatever youre dreaming on"
  "absolutely unhinged"
  "the vibes are immaculate"
  "this is the content i signed up for"
  "please keep dreaming for us"
  "my dreams are so boring compared to this"
  "this feels like a movie pitch"
  "i would watch this movie"
  "someone get this person a book deal"
  "the details are what make this"
  "chef kiss on the weirdness"
)

MOODS=("nightmare" "anxious" "neutral" "pleasant" "euphoric")

echo "Creating $NUM_USERS users..."
for i in $(seq 1 $NUM_USERS); do
  HANDLE="dreamer${i}.test"
  curl -s -X POST $PDS/xrpc/com.atproto.server.createAccount \
    -H "Content-Type: application/json" \
    -d "{\"handle\":\"$HANDLE\",\"password\":\"password123\",\"email\":\"dreamer${i}@dreamlog.app\"}" > /dev/null 2>&1
  if (( i % 10 == 0 )); then echo "  $i/$NUM_USERS users"; fi
done

echo ""
echo "Logging in all users..."
TOKENS=()
DIDS=()
# Login existing users too
for u in "luna.test" "morpheus.test" "sleepyhead.test" "nocturn.test"; do
  DATA=$(curl -s -X POST $PDS/xrpc/com.atproto.server.createSession \
    -H "Content-Type: application/json" \
    -d "{\"identifier\":\"$u\",\"password\":\"password123\"}")
  TOKENS+=($(echo $DATA | python3 -c "import sys,json;print(json.load(sys.stdin)['accessJwt'])" 2>/dev/null))
  DIDS+=($(echo $DATA | python3 -c "import sys,json;print(json.load(sys.stdin)['did'])" 2>/dev/null))
done

for i in $(seq 1 $NUM_USERS); do
  DATA=$(curl -s -X POST $PDS/xrpc/com.atproto.server.createSession \
    -H "Content-Type: application/json" \
    -d "{\"identifier\":\"dreamer${i}.test\",\"password\":\"password123\"}")
  T=$(echo $DATA | python3 -c "import sys,json;print(json.load(sys.stdin)['accessJwt'])" 2>/dev/null)
  D=$(echo $DATA | python3 -c "import sys,json;print(json.load(sys.stdin)['did'])" 2>/dev/null)
  if [ -n "$T" ] && [ "$T" != "" ]; then
    TOKENS+=("$T")
    DIDS+=("$D")
  fi
  if (( i % 10 == 0 )); then echo "  $i/$NUM_USERS logged in"; fi
done

TOTAL_USERS=${#TOKENS[@]}
echo "  $TOTAL_USERS users ready"

echo ""
echo "Posting $NUM_POSTS dreams..."
DREAM_URIS=()
DREAM_CIDS=()

for i in $(seq 1 $NUM_POSTS); do
  USER_IDX=$((RANDOM % TOTAL_USERS))
  TEXT_IDX=$((RANDOM % ${#DREAM_TEXTS[@]}))
  MOOD_IDX=$((RANDOM % 5))
  VIV=$(( (RANDOM % 5) + 1 ))
  WEIRD=$(( (RANDOM % 5) + 1 ))
  
  # Random date in last 30 days
  DAYS_AGO=$((RANDOM % 30))
  HOURS=$((RANDOM % 24))
  DATE=$(date -u -v-${DAYS_AGO}d -v${HOURS}H +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d "-${DAYS_AGO} days +${HOURS} hours" +%Y-%m-%dT%H:%M:%SZ 2>/dev/null)

  RESULT=$(curl -s -X POST $PDS/xrpc/com.atproto.repo.createRecord \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer ${TOKENS[$USER_IDX]}" \
    -d "{
      \"repo\": \"${DIDS[$USER_IDX]}\",
      \"collection\": \"community.dreamlog.dream\",
      \"record\": {
        \"text\": \"${DREAM_TEXTS[$TEXT_IDX]}\",
        \"vividness\": $VIV,
        \"weirdness\": $WEIRD,
        \"mood\": \"${MOODS[$MOOD_IDX]}\",
        \"createdAt\": \"$DATE\"
      }
    }")
  
  URI=$(echo $RESULT | python3 -c "import sys,json;print(json.load(sys.stdin).get('uri',''))" 2>/dev/null)
  CID=$(echo $RESULT | python3 -c "import sys,json;print(json.load(sys.stdin).get('cid',''))" 2>/dev/null)
  
  if [ -n "$URI" ] && [ "$URI" != "" ]; then
    DREAM_URIS+=("$URI")
    DREAM_CIDS+=("$CID")
  fi

  if (( i % 50 == 0 )); then echo "  $i/$NUM_POSTS dreams"; fi
done

echo "  ${#DREAM_URIS[@]} dreams created"

echo ""
echo "Adding comments..."
TOTAL_COMMENTS=0
for i in "${!DREAM_URIS[@]}"; do
  NUM_COMMENTS=$((RANDOM % COMMENTS_PER_POST + 1))
  for j in $(seq 1 $NUM_COMMENTS); do
    USER_IDX=$((RANDOM % TOTAL_USERS))
    COMMENT_IDX=$((RANDOM % ${#COMMENT_TEXTS[@]}))
    curl -s -X POST $PDS/xrpc/com.atproto.repo.createRecord \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer ${TOKENS[$USER_IDX]}" \
      -d "{
        \"repo\": \"${DIDS[$USER_IDX]}\",
        \"collection\": \"community.dreamlog.comment\",
        \"record\": {
          \"text\": \"${COMMENT_TEXTS[$COMMENT_IDX]}\",
          \"subject\": {\"uri\": \"${DREAM_URIS[$i]}\", \"cid\": \"${DREAM_CIDS[$i]}\"},
          \"createdAt\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"
        }
      }" > /dev/null
    TOTAL_COMMENTS=$((TOTAL_COMMENTS + 1))
  done
  if (( (i + 1) % 100 == 0 )); then echo "  commented on $((i + 1))/${#DREAM_URIS[@]} dreams ($TOTAL_COMMENTS comments)"; fi
done

echo ""
echo "Done! ${#DREAM_URIS[@]} dreams, $TOTAL_COMMENTS comments, $TOTAL_USERS users"
