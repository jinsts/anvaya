// alloc.go: keeps about 20 MB of live data and allocates 400 MB of
// short-lived garbage in 64 KB pieces, so the collector runs many cycles.
// Run it with GODEBUG=gctrace=1 and different GOGC and GOMEMLIMIT settings;
// the runtime prints one line per cycle on stderr.
package main

import (
	"fmt"
	"math"
	"runtime"
	"runtime/debug"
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

// finishCycles lets a cycle that is still running end and print its whole
// trace line, because returning from main would cut the line short. Changing
// GOMAXPROCS waits for that cycle without starting one. Only then is the
// collector turned off, since the settings also decide the goal a running
// cycle prints.
func finishCycles() {
	runtime.GOMAXPROCS(runtime.GOMAXPROCS(0) + 1)
	debug.SetMemoryLimit(math.MaxInt64)
	debug.SetGCPercent(-1)
}

func main() {
	for i := 0; i < 320; i++ { // 320 × 64 KB = 20 MB kept
		live = append(live, make([]byte, 64<<10))
	}
	for i := 0; i < 6400; i++ { // 6,400 × 64 KB = 400 MB of garbage
		sink = make([]byte, 64<<10)
		sink[0] = byte(i)
		spin(20_000) // some work per allocation, so marking keeps up
	}
	finishCycles()
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Printf("cycles,%d\n", m.NumGC)
	fmt.Println(len(live))
}
