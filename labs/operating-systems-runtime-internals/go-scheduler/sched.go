// sched.go: how many Ps (GOMAXPROCS) run goroutines' CPU work, and what a
// goroutine blocked in a system call does to its P. Prints lines
// "<case>,<what>,<value>":
//
//	cpu,<procs>,<ms>    eight goroutines that each do the same fixed CPU work,
//	                    with GOMAXPROCS 1, 2 and 4: when the last finished
//	handoff,...         with GOMAXPROCS 1, one goroutine blocks for 300 ms in
//	                    a nanosleep system call while four others do the
//	                    fixed work: when the work and the call finished, and
//	                    how many OS threads the process had
package main

import (
	"fmt"
	"os"
	"runtime"
	"strings"
	"sync"
	"syscall"
	"time"
)

// work does a fixed amount of CPU work, about 50 ms on the recording
// machine; a fixed amount, not a fixed time, so sharing a P slows it down.
var sink uint64

func work() {
	x := uint64(88172645463325252)
	for i := 0; i < 30_000_000; i++ {
		x ^= x << 13
		x ^= x >> 7
		x ^= x << 17
	}
	sink += x
}

func threads() string {
	status, _ := os.ReadFile("/proc/self/status")
	for _, line := range strings.Split(string(status), "\n") {
		if strings.HasPrefix(line, "Threads:") {
			return strings.TrimSpace(strings.TrimPrefix(line, "Threads:"))
		}
	}
	return "?"
}

func main() {
	runtime.GOMAXPROCS(1)
	one := time.Now()
	work()
	single := time.Since(one)
	for _, procs := range []int{1, 2, 4} {
		runtime.GOMAXPROCS(procs)
		start := time.Now()
		var wg sync.WaitGroup
		for i := 0; i < 8; i++ {
			wg.Add(1)
			go func() { defer wg.Done(); work() }()
		}
		wg.Wait()
		fmt.Printf("cpu,%d,%d\n", procs, time.Since(start).Milliseconds())
	}

	runtime.GOMAXPROCS(1)
	start := time.Now()
	callDone := make(chan time.Duration)
	go func() {
		ts := syscall.NsecToTimespec(int64(300 * time.Millisecond))
		syscall.Nanosleep(&ts, nil) // a blocking system call, not a Go sleep
		callDone <- time.Since(start)
	}()
	time.Sleep(time.Millisecond) // let it enter the call
	var wg sync.WaitGroup
	for i := 0; i < 4; i++ {
		wg.Add(1)
		go func() { defer wg.Done(); work() }()
	}
	wg.Wait()
	cpu := time.Since(start)
	during := threads()
	fmt.Printf("single,one work ms,%d\n", single.Milliseconds())
	call := <-callDone
	fmt.Printf("handoff,work done ms,%d\n", cpu.Milliseconds())
	fmt.Printf("handoff,system call done ms,%d\n", call.Milliseconds())
	fmt.Printf("handoff,os threads during the call,%s\n", during)
}
