// work.go: the concurrency-models lesson's load as goroutines. Eight
// requests arrive together; each does 5 ms of CPU work and then waits
// 50 ms, with GOMAXPROCS 4. Prints "finish,<ms>" for each request, in
// order of finishing, and the calibration it used.
package main

import (
	"fmt"
	"runtime"
	"sort"
	"sync"
	"time"
)

var sink uint64

// spin does n steps of a xorshift generator: a fixed amount of CPU work.
func spin(n int) {
	x := uint64(88172645463325252)
	for i := 0; i < n; i++ {
		x ^= x << 13
		x ^= x >> 7
		x ^= x << 17
	}
	sink += x
}

// calibrate returns the steps that take 5 ms on one core, from the fastest
// of five timed runs of a million steps.
func calibrate() int {
	best := time.Hour
	for i := 0; i < 5; i++ {
		start := time.Now()
		spin(1_000_000)
		if d := time.Since(start); d < best {
			best = d
		}
	}
	return int(float64(1_000_000) * float64(5*time.Millisecond) / float64(best))
}

func main() {
	runtime.GOMAXPROCS(4)
	steps := calibrate()
	fmt.Printf("steps,%d\n", steps)
	start := time.Now()
	finishes := make([]int64, 8)
	var wg sync.WaitGroup
	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func(i int) {
			defer wg.Done()
			spin(steps)                       // the CPU part
			time.Sleep(50 * time.Millisecond) // the wait, holding no thread
			finishes[i] = time.Since(start).Milliseconds()
		}(i)
	}
	wg.Wait()
	sort.Slice(finishes, func(a, b int) bool { return finishes[a] < finishes[b] })
	for _, f := range finishes {
		fmt.Printf("finish,%d\n", f)
	}
}
