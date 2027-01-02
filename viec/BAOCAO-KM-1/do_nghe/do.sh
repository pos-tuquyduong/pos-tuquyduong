G=/home/claude/goc2; N=/home/claude/goc; git -C $G checkout -q -- .; git -C $G checkout -q --detach 7eb695f2
O=/home/claude/bt5/do; rm -rf $O; mkdir -p $O
cd $N; for f in $(git diff --name-only origin/main..HEAD -- cong_cu) ; do cp $f $G/$f; done
cd $G; for f in $(git -C $N diff --name-only origin/main..HEAD -- cong_cu); do timeout 400 node $f > $O/$(basename $f).txt 2>&1; echo "$f $? $(grep -c '✗' $O/$(basename $f).txt)"; done
git checkout -q -- cong_cu; rm -f cong_cu/thu_BAOCAOKM1.js
