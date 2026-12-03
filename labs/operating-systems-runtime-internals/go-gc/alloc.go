// alloc.go: keeps about 20 MB of live data and allocates 400 MB of
// short-lived garbage in 64 KB pieces, so the collector runs many cycles.
// Run it with GODEBUG=gctrace=1 and different GOGC and GOMEMLIMIT settings;
// the runtime prints one line per cycle on stderr.
package main

import (
	"fmt"
	"runtime"
)

var live [][]byte
var x uint64 = 88172645463325252

func spin(n int) {
	for i := 0; i < n; i++ {
		x ^= x << 13
		x ^= x >> 7
		x ^= x << 17
	}
}

var sink []byte

func main() {
	for i := 0; i < 320; i++ { // 320 × 64 KB = 20 MB kept
		live = append(live, make([]byte, 64<<10))
	}
	for i := 0; i < 6400; i++ { // 6,400 × 64 KB = 400 MB of garbage
		sink = make([]byte, 64<<10)
		sink[0] = byte(i)
		spin(20_000) // some work per allocation, so marking keeps up
	}
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Printf("cycles,%d\n", m.NumGC)
	fmt.Println(len(live))
}
