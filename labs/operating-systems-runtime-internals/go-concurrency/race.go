// race.go: the same counter updated by two goroutines three ways. Built with
// -race, the race detector reports what it saw happen concurrently and the
// program exits with status 66; it prints each version's final count.
package main

import (
	"fmt"
	"sync"
)

// unsynchronized: both goroutines read and write hits with nothing ordering
// one goroutine's accesses against the other's.
func unsynchronized() int {
	hits := 0
	var wg sync.WaitGroup
	for g := 0; g < 2; g++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := 0; i < 1000; i++ {
				hits++
			}
		}()
	}
	wg.Wait()
	return hits
}

// withMutex: each update happens under the lock, so every Unlock is
// synchronized before the next Lock.
func withMutex() int {
	hits := 0
	var mu sync.Mutex
	var wg sync.WaitGroup
	for g := 0; g < 2; g++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := 0; i < 1000; i++ {
				mu.Lock()
				hits++
				mu.Unlock()
			}
		}()
	}
	wg.Wait()
	return hits
}

// withChannel: one goroutine owns hits; the others send it updates.
func withChannel() int {
	updates := make(chan int)
	done := make(chan int)
	go func() {
		hits := 0
		for n := range updates {
			hits += n
		}
		done <- hits
	}()
	var wg sync.WaitGroup
	for g := 0; g < 2; g++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := 0; i < 1000; i++ {
				updates <- 1
			}
		}()
	}
	wg.Wait()
	close(updates)
	return <-done
}

func main() {
	fmt.Printf("unsynchronized,%d\n", unsynchronized())
	fmt.Printf("mutex,%d\n", withMutex())
	fmt.Printf("channel,%d\n", withChannel())
}
