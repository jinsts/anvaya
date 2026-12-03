// escape.go: four functions whose values the compiler places on the stack
// or the heap. go build -gcflags=-m prints its decisions; go:noinline keeps
// each function separate so the report reads one function at a time.
package main

type point struct{ x, y int }

// sum's point never leaves the function: it can live on the stack.
//
//go:noinline
func sum() int {
	p := point{1, 2}
	return p.x + p.y
}

// newPoint returns a pointer to its point, which outlives the call.
//
//go:noinline
func newPoint() *point {
	p := point{3, 4}
	return &p
}

// keep stores a pointer in a package-level variable.
var kept *point

//go:noinline
func keep() {
	p := point{5, 6}
	kept = &p
}

// length only reads through the pointer it is given.
//
//go:noinline
func length(p *point) int {
	return p.x*p.x + p.y*p.y
}

func main() {
	keep()
	q := point{7, 8}
	println(sum(), newPoint().x, kept.y, length(&q))
}
