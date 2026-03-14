#!/bin/bash
PDS=http://localhost:3000

login() {
  curl -s -X POST $PDS/xrpc/com.atproto.server.createSession \
    -H "Content-Type: application/json" \
    -d "{\"identifier\":\"$1\",\"password\":\"$2\"}"
}

post_dream() {
  local TOKEN=$1 DID=$2 TEXT=$3 VIV=$4 WEIRD=$5 MOOD=$6 DATE=$7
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
        \"createdAt\": \"$DATE\"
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
    }"
}

post_like() {
  local TOKEN=$1 DID=$2 URI=$3 CID=$4
  curl -s -X POST $PDS/xrpc/com.atproto.repo.createRecord \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{
      \"repo\": \"$DID\",
      \"collection\": \"community.dreamlog.like\",
      \"record\": {
        \"subject\": {\"uri\": \"$URI\", \"cid\": \"$CID\"},
        \"createdAt\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"
      }
    }"
}

uri() { echo "$1" | python3 -c "import sys,json;print(json.load(sys.stdin)['uri'])"; }
cid() { echo "$1" | python3 -c "import sys,json;print(json.load(sys.stdin)['cid'])"; }

echo "Logging in..."
LUNA=$(login luna.test password123)
LUNA_T=$(echo $LUNA | python3 -c "import sys,json;print(json.load(sys.stdin)['accessJwt'])")
LUNA_D=$(echo $LUNA | python3 -c "import sys,json;print(json.load(sys.stdin)['did'])")

MORPHEUS=$(login morpheus.test password123)
MORPHEUS_T=$(echo $MORPHEUS | python3 -c "import sys,json;print(json.load(sys.stdin)['accessJwt'])")
MORPHEUS_D=$(echo $MORPHEUS | python3 -c "import sys,json;print(json.load(sys.stdin)['did'])")

SLEEPY=$(login sleepyhead.test password123)
SLEEPY_T=$(echo $SLEEPY | python3 -c "import sys,json;print(json.load(sys.stdin)['accessJwt'])")
SLEEPY_D=$(echo $SLEEPY | python3 -c "import sys,json;print(json.load(sys.stdin)['did'])")

NOCTURN=$(login nocturn.test password123)
NOCTURN_T=$(echo $NOCTURN | python3 -c "import sys,json;print(json.load(sys.stdin)['accessJwt'])")
NOCTURN_D=$(echo $NOCTURN | python3 -c "import sys,json;print(json.load(sys.stdin)['did'])")

echo "Posting dreams..."

D1=$(post_dream "$LUNA_T" "$LUNA_D" "I was swimming through the sky and the clouds tasted like marshmallows. My dead grandmother was there and she said the fish know everything and then I woke up crying" 5 4 "euphoric" "2026-03-13T07:30:00Z")
echo "  luna: cloud swimming"

D2=$(post_dream "$LUNA_T" "$LUNA_D" "Teeth falling out again but this time they were USB sticks and everyone at work was plugging them into their laptops to read my memories" 3 5 "anxious" "2026-03-12T06:45:00Z")
echo "  luna: usb teeth"

D3=$(post_dream "$LUNA_T" "$LUNA_D" "Just a normal day at the office except the office was underwater and my boss was an octopus. Honestly he was a better manager" 4 3 "pleasant" "2026-03-11T08:00:00Z")
echo "  luna: octopus boss"

D4=$(post_dream "$MORPHEUS_T" "$MORPHEUS_D" "I invented a new color. I cant describe it now but in the dream everyone was amazed. I won the Nobel Prize for it and gave a speech entirely in a language I dont speak" 5 5 "euphoric" "2026-03-14T06:00:00Z")
echo "  morpheus: new color"

D5=$(post_dream "$MORPHEUS_T" "$MORPHEUS_D" "Being chased through IKEA by a giant meatball. Every time I turned a corner I was in another showroom. The meatball was gaining on me. I could hear it rolling" 4 4 "nightmare" "2026-03-13T05:30:00Z")
echo "  morpheus: ikea meatball"

D6=$(post_dream "$MORPHEUS_T" "$MORPHEUS_D" "Had a conversation with my cat about politics. She made some good points honestly. Something about fish subsidies" 3 3 "pleasant" "2026-03-12T07:15:00Z")
echo "  morpheus: political cat"

D7=$(post_dream "$MORPHEUS_T" "$MORPHEUS_D" "I was late for an exam for a class I forgot I signed up for. Classic. But the exam was just draw a horse and I couldnt remember what horses look like" 2 2 "anxious" "2026-03-10T06:30:00Z")
echo "  morpheus: horse exam"

D8=$(post_dream "$SLEEPY_T" "$SLEEPY_D" "My phone screen cracked and bees came out. Not angry bees though they were apologetic. One of them said sorry about your screen mate in an Australian accent" 4 5 "neutral" "2026-03-14T07:00:00Z")
echo "  sleepy: aussie bees"

D9=$(post_dream "$SLEEPY_T" "$SLEEPY_D" "I could fly but only about 2 feet off the ground. Just hovering. Everyone was impressed anyway. I used it to skip queues" 3 2 "pleasant" "2026-03-13T06:30:00Z")
echo "  sleepy: low flying"

D10=$(post_dream "$SLEEPY_T" "$SLEEPY_D" "Went to a restaurant where the menu was just pictures of doors. I ordered the blue one and they brought me a feeling. It tasted like Tuesday" 5 5 "euphoric" "2026-03-11T07:45:00Z")
echo "  sleepy: door restaurant"

D11=$(post_dream "$NOCTURN_T" "$NOCTURN_D" "I was in a zoom meeting but everyone was a different version of me from parallel universes. Business me was presenting. Pirate me was not paying attention" 4 4 "pleasant" "2026-03-14T05:00:00Z")
echo "  nocturn: parallel zoom"

D12=$(post_dream "$NOCTURN_T" "$NOCTURN_D" "The floor was slowly becoming lava but like bureaucratically. There were forms to fill out before it could reach you. I was filling them out wrong on purpose to buy time" 3 5 "anxious" "2026-03-13T04:30:00Z")
echo "  nocturn: bureaucratic lava"

D13=$(post_dream "$NOCTURN_T" "$NOCTURN_D" "My childhood home but all the rooms were in the wrong order. Kitchen where the bathroom should be. Found a room Id never seen before. It was full of clocks all showing different times" 5 4 "nightmare" "2026-03-12T05:00:00Z")
echo "  nocturn: wrong rooms"

D14=$(post_dream "$NOCTURN_T" "$NOCTURN_D" "I was a tree for like 200 years. It was actually really peaceful. A bird built a nest in my hair. I didnt mind" 4 3 "euphoric" "2026-03-10T08:00:00Z")
echo "  nocturn: tree life"

echo ""
echo "Adding likes..."
post_like "$MORPHEUS_T" "$MORPHEUS_D" "$(uri "$D1")" "$(cid "$D1")" > /dev/null
post_like "$SLEEPY_T" "$SLEEPY_D" "$(uri "$D1")" "$(cid "$D1")" > /dev/null
post_like "$NOCTURN_T" "$NOCTURN_D" "$(uri "$D1")" "$(cid "$D1")" > /dev/null
post_like "$LUNA_T" "$LUNA_D" "$(uri "$D4")" "$(cid "$D4")" > /dev/null
post_like "$SLEEPY_T" "$SLEEPY_D" "$(uri "$D4")" "$(cid "$D4")" > /dev/null
post_like "$LUNA_T" "$LUNA_D" "$(uri "$D5")" "$(cid "$D5")" > /dev/null
post_like "$MORPHEUS_T" "$MORPHEUS_D" "$(uri "$D8")" "$(cid "$D8")" > /dev/null
post_like "$NOCTURN_T" "$NOCTURN_D" "$(uri "$D8")" "$(cid "$D8")" > /dev/null
post_like "$LUNA_T" "$LUNA_D" "$(uri "$D10")" "$(cid "$D10")" > /dev/null
post_like "$MORPHEUS_T" "$MORPHEUS_D" "$(uri "$D10")" "$(cid "$D10")" > /dev/null
post_like "$NOCTURN_T" "$NOCTURN_D" "$(uri "$D10")" "$(cid "$D10")" > /dev/null
post_like "$LUNA_T" "$LUNA_D" "$(uri "$D11")" "$(cid "$D11")" > /dev/null
post_like "$MORPHEUS_T" "$MORPHEUS_D" "$(uri "$D2")" "$(cid "$D2")" > /dev/null
echo "  done"

echo ""
echo "Adding comments..."
post_comment "$MORPHEUS_T" "$MORPHEUS_D" "$(uri "$D1")" "$(cid "$D1")" "the fish DO know everything. this is a prophecy" > /dev/null
post_comment "$SLEEPY_T" "$SLEEPY_D" "$(uri "$D1")" "$(cid "$D1")" "marshmallow clouds omg i had something similar last week" > /dev/null
post_comment "$NOCTURN_T" "$NOCTURN_D" "$(uri "$D1")" "$(cid "$D1")" "the grandmother bit got me. dreams with dead relatives hit different" > /dev/null

post_comment "$LUNA_T" "$LUNA_D" "$(uri "$D4")" "$(cid "$D4")" "i need to know what the color looked like. this is going to haunt me" > /dev/null
post_comment "$SLEEPY_T" "$SLEEPY_D" "$(uri "$D4")" "$(cid "$D4")" "nobel prize for a color is honestly deserved" > /dev/null

post_comment "$LUNA_T" "$LUNA_D" "$(uri "$D5")" "$(cid "$D5")" "the rolling sound is the worst part of this" > /dev/null
post_comment "$NOCTURN_T" "$NOCTURN_D" "$(uri "$D5")" "$(cid "$D5")" "ikea is already a nightmare when youre awake" > /dev/null

post_comment "$MORPHEUS_T" "$MORPHEUS_D" "$(uri "$D8")" "$(cid "$D8")" "australian bees are the most polite bees" > /dev/null
post_comment "$LUNA_T" "$LUNA_D" "$(uri "$D8")" "$(cid "$D8")" "sorry about your screen mate lmaooo" > /dev/null

post_comment "$LUNA_T" "$LUNA_D" "$(uri "$D10")" "$(cid "$D10")" "tasted like tuesday is the most dream sentence ive ever heard" > /dev/null
post_comment "$MORPHEUS_T" "$MORPHEUS_D" "$(uri "$D10")" "$(cid "$D10")" "what does tuesday taste like though. i need answers" > /dev/null
post_comment "$NOCTURN_T" "$NOCTURN_D" "$(uri "$D10")" "$(cid "$D10")" "slightly metallic with a hint of obligation" > /dev/null

post_comment "$SLEEPY_T" "$SLEEPY_D" "$(uri "$D11")" "$(cid "$D11")" "pirate you sounds like the real you tbh" > /dev/null
post_comment "$LUNA_T" "$LUNA_D" "$(uri "$D11")" "$(cid "$D11")" "i want a spinoff dream about pirate you" > /dev/null

post_comment "$MORPHEUS_T" "$MORPHEUS_D" "$(uri "$D2")" "$(cid "$D2")" "USB teeth is genuinely terrifying. what were the files" > /dev/null
post_comment "$NOCTURN_T" "$NOCTURN_D" "$(uri "$D2")" "$(cid "$D2")" "this is what anxiety looks like in 2026" > /dev/null
echo "  done"

echo ""
echo "Seeding complete! 14 dreams, 13 likes, 16 comments"
