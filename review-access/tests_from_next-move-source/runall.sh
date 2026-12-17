run(){ for t in "$@"; do timeout 300 node -r ./bwgshim.cjs $t.cjs > out_$t.txt 2>&1; echo "$t rc=$? errs=$(grep -o "errs.*" out_$t.txt | head -c 150 | tr '\n' ' ')"; done; }
run rt rt2 upd toys404 qa6 kit &
run pf clk box sb ts focus &
run gdn3 gdn6 bwg mus aid gdn4 &
run sf story story2 cr crfight axe autocare nurse me axel &
wait
