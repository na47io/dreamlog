#!/bin/bash
PDS=http://localhost:3000

login() {
  curl -s -X POST $PDS/xrpc/com.atproto.server.createSession \
    -H "Content-Type: application/json" \
    -d "{\"identifier\":\"$1\",\"password\":\"$2\"}"
}

post_dream() {
  local TOKEN=$1 DID=$2 TEXT=$3 VIV=$4 WEIRD=$5 MOOD=$6
  curl -s -X POST $PDS/xrpc/com.atproto.repo.createRecord \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{
      \"repo\": \"$DID\",
      \"collection\": \"community.dreamlog.dream\",
      \"record\": {
        \"text\": \"$TEXT\",
        \"vividness\": $VIV,
        \"weirdness\": $WEIRD,
        \"mood\": \"$MOOD\",
        \"createdAt\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"
      }
    }"
}

post_comment() {
  local TOKEN=$1 DID=$2 URI=$3 CID=$4 TEXT=$5
  curl -s -X POST $PDS/xrpc/com.atproto.repo.createRecord \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{
      \"repo\": \"$DID\",
      \"collection\": \"community.dreamlog.comment\",
      \"record\": {
        \"text\": \"$TEXT\",
        \"subject\": {\"uri\": \"$URI\", \"cid\": \"$CID\"},
        \"createdAt\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"
      }
    }" > /dev/null
}

USERS=("luna.test" "morpheus.test" "sleepyhead.test" "nocturn.test")
TOKENS=()
DIDS=()

echo "Logging in users..."
for u in "${USERS[@]}"; do
  DATA=$(login "$u" "password123")
  TOKENS+=($(echo $DATA | python3 -c "import sys,json;print(json.load(sys.stdin)['accessJwt'])"))
  DIDS+=($(echo $DATA | python3 -c "import sys,json;print(json.load(sys.stdin)['did'])"))
done

echo "Creating dream..."
DREAM=$(post_dream "${TOKENS[0]}" "${DIDS[0]}" \
  "I was in a library where every book was a different version of my life. I picked one up and it was just 400 pages of me eating toast. Another one had me as president of a country that doesnt exist. The librarian was a cloud" \
  5 5 "euphoric")
DREAM_URI=$(echo $DREAM | python3 -c "import sys,json;print(json.load(sys.stdin)['uri'])")
DREAM_CID=$(echo $DREAM | python3 -c "import sys,json;print(json.load(sys.stdin)['cid'])")
echo "  dream: $DREAM_URI"

COMMENTS=(
  "this is the most luna dream ever"
  "400 pages of toast im dead"
  "which country were you president of"
  "the cloud librarian feels right somehow"
  "i had a library dream once but all the books were blank"
  "the toast version of your life sounds peaceful honestly"
  "president of where though. this matters"
  "clouds would make great librarians they have all the time"
  "was the toast good at least"
  "i want the 400 page toast book published"
  "did you read any other books or just those two"
  "a country that doesnt exist YET"
  "the librarian being a cloud is peak subconscious"
  "i bet the toast book was a page turner"
  "what kind of toast. this is important"
  "sourdough or we riot"
  "imagine being president and your main policy is toast"
  "the library of babel but make it personal"
  "was the cloud librarian helpful or judgey"
  "this dream has layers. like toast"
  "i need a sequel to this dream"
  "the president book probably had better toast"
  "clouds cant judge they literally have no face"
  "speaking of toast i had a dream about butter once"
  "butter dream guy checking in we are not the same"
  "400 pages. single spaced or double"
  "the real question is did dream you enjoy the toast"
  "this feels like a borges short story"
  "borges wishes he wrote the toast book"
  "im going to start a dream journal because of this post"
  "already journaling. its mostly toast related now"
  "the cloud was probably judging you for reading about toast"
  "plot twist: the cloud IS the toast"
  "wait what if all the books are running simultaneously"
  "multiverse toast theory"
  "this comment section is better than the dream"
  "disagree the dream is perfect"
  "can we talk about the country that doesnt exist"
  "it exists in the dream therefore it exists"
  "dream geography is valid geography"
  "i looked up my dream country on google maps. not there. suspicious"
  "the fact that you checked is concerning"
  "or maybe we are the ones who dont exist"
  "ok calm down morpheus"
  "ironic coming from someone called morpheus"
  "this got philosophical fast"
  "back to toast please"
  "toast is philosophical if you think about it"
  "bread goes in. toast comes out. you cant explain that"
  "the library had a returns desk or nah"
  "can you return a life you dont want"
  "this thread is unhinged and i love it"
  "luna please dream more we need content"
  "dreaming on demand is not a thing sadly"
  "or IS it. lucid dreaming enters the chat"
  "last time i tried lucid dreaming i just fell asleep normally"
  "skill issue"
  "brutal but fair"
  "how many other books were there"
  "infinite probably. its a dream library"
  "infinite toast"
  "infinite presidents"
  "infinite clouds"
  "this is getting out of hand"
  "no this is getting INTO hand. dream hand"
  "what does that even mean"
  "nobody knows but its provocative"
  "it gets the people going"
  "i want a dream where im a cloud librarian"
  "be the cloud you want to see in the world"
  "im adding that to my vision board"
  "vision board is just a waking dream"
  "everything is a dream if youre tired enough"
  "thats called hallucinating"
  "potato potato"
  "that doesnt work in text"
  "nothing works in text. see: this entire thread"
  "i have been reading this thread for 10 minutes"
  "time well spent"
  "the toast would agree"
  "toast cant agree it has no consciousness"
  "you dont know that"
  "toast consciousness discourse in a dream app. peak 2026"
  "we have peaked. shut it down"
  "no keep going i need to know about the toast"
  "THE TOAST WAS SOURDOUGH"
  "FINALLY"
  "worth the wait"
  "sourdough is the superior toast and this dream proves it"
  "i knew it. clouds only serve sourdough"
  "this is now my favorite thread on the internet"
  "its not on the internet its on atproto"
  "nerd"
  "proud nerd"
  "can someone dream about bagels next"
  "ill try tonight. no promises"
  "bagel sequel incoming"
  "this app is going to change the world"
  "or at least the toast industry"
  "goodnight everyone. may your dreams have good bread"
  "and helpful cloud librarians"
  "amen"
)

echo "Posting ${#COMMENTS[@]} comments..."
for i in "${!COMMENTS[@]}"; do
  USER_IDX=$((i % 4))
  post_comment "${TOKENS[$USER_IDX]}" "${DIDS[$USER_IDX]}" "$DREAM_URI" "$DREAM_CID" "${COMMENTS[$i]}"
  if (( (i + 1) % 10 == 0 )); then
    echo "  $((i + 1))/${#COMMENTS[@]}"
  fi
done

echo "Done! ${#COMMENTS[@]} comments on $DREAM_URI"
