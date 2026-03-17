# USACO Bronze 2024 February - Problem 2: Milk Exchange

This repository contains a JavaScript solution for the USACO problem **Milk Exchange**.

Problem link: https://usaco.org/index.php?page=viewproblem2&cpid=1396

## What the problem asks

We have `N` cows in a circle. Each cow has:

- a bucket capacity `a[i]`
- a direction:
  - `L` = pass 1 liter to the cow on the left each minute
  - `R` = pass 1 liter to the cow on the right each minute

All buckets start completely full.

Every minute:

- if a cow has at least 1 liter, she sends 1 liter in her chosen direction
- all sending happens at the same time
- if a cow ever ends up with more milk than her bucket can hold, the extra milk is lost

We need to find the **total milk remaining after `M` minutes**.

---

## Big idea

At first, this problem looks like we need to simulate every minute.

That would be too slow because:

- `N` can be up to `200,000`
- `M` can be up to `1,000,000,000`

So we need to find a pattern.

---

## Step 1: When does milk get lost?

A cow loses milk only if she receives **too much** milk in the same minute.

Since a cow can send out at most 1 liter per minute, the only way milk is lost is when a cow receives milk from **both neighbors** in the same minute.

That happens exactly at an `RL` boundary.

Why?

Suppose cow `i` is followed by cow `i+1`.

- if cow `i` is `R`, she sends milk to the right
- if cow `i+1` is `L`, she sends milk to the left

So those two cows are sending milk toward each other.

That creates a special pair:

```text
... R | L ...
```

The last `R` and the first `L` keep exchanging milk forever. Those two cows never run out.

Now think about the cows just outside this pair:

- the rest of the `R` run feeds into the last `R`
- the rest of the `L` run feeds into the first `L`

Every liter that tries to enter those already-stable cows gets spilled.

So all milk loss happens at `RL` boundaries.

---

## Step 2: Break the circle into runs

The string is made of runs like:

```text
RRRLLRRLLL
```

which becomes:

- `RRR`
- `LL`
- `RR`
- `LLL`

Every time an `R` run is followed by an `L` run, there is an `RL` boundary.

For one such boundary:

```text
RRR | LL
```

- the **last `R`** is part of the stable pair
- the **first `L`** is part of the stable pair
- all earlier `R`s in that run eventually spill into the last `R`
- all later `L`s in that run eventually spill into the first `L`

So for one boundary, the total possible spilled milk is:

- sum of capacities of the `R` run **excluding the last `R`**
- plus sum of capacities of the `L` run **excluding the first `L`**

But we only wait `M` minutes.

A side can spill at most **1 liter per minute**, so after `M` minutes a side contributes:

```text
min(M, milk on that side)
```

So for one `RL` boundary:

```text
loss = min(M, sum_of_R_run_except_last) + min(M, sum_of_L_run_except_first)
```

Add that over all `RL` boundaries.

---

## Step 3: Why does `min(M, side_sum)` work?

Look at just one side, for example a run of `R`s:

```text
R R R | L
```

The last `R` is part of the forever-exchanging pair, so it never runs out.

The cows before it feed into it like a chain.

Suppose their capacities are:

```text
5 8 4 | 9
```

The `4` is the last `R`, so it is in the stable pair.

The amount of milk that can flow into that stable cow from the left is:

```text
5 + 8 = 13
```

Why?

- the first cow can send for 5 minutes
- the second cow receives those liters and can also send its own 8 liters
- together, that side can keep supplying milk for 13 minutes

Since only 1 extra liter can spill per minute, after `M` minutes the spill from that side is:

```text
min(M, 13)
```

The exact same reasoning works for the `L` side.

---

## Step 4: Algorithm

1. Read `N`, `M`, the string `s`, and the capacities `a`
2. Compute the total initial milk = sum of all capacities
3. Walk around the circle and build maximal runs of identical letters
4. For each run:
   - store its letter (`R` or `L`)
   - store the sum of capacities in that run
   - store the first and last cow capacity in that run
5. For each run `i`:
   - if run `i` is `R` and the next run is `L`, then there is an `RL` boundary
   - loss on the `R` side is `runSum - lastCapacity`
   - loss on the `L` side is `nextRunSum - firstCapacity`
   - add `min(M, leftLossSource)` and `min(M, rightLossSource)`
6. Answer = total milk - total loss

---

## Why this is correct

We prove two important facts.

### Fact 1: Milk is only lost at `RL` boundaries

Inside a run of all `R`s or all `L`s, each cow has at most one incoming neighbor.

That means no cow can receive more than 1 liter in a minute from the structure of the run alone, so no overflow happens there.

Overflow only happens where two directions meet inward:

```text
R | L
```

At that boundary, the last `R` and first `L` keep each other full forever.

So any additional milk arriving from the outside must be spilled.

### Fact 2: The total milk that can spill from one side equals the sum of capacities on that side

Consider a chain of cows that all feed toward the stable boundary cow.

Each cow can send all of:

- her own milk
- plus every liter she receives from farther away

So the total number of minutes that side can continue supplying 1 liter per minute is exactly the sum of capacities on that side.

Since at most 1 extra liter spills per minute from that side, after `M` minutes the amount spilled from that side is:

```text
min(M, sideSum)
```

Adding both sides of every `RL` boundary gives the total loss.

Therefore:

```text
answer = total initial milk - total loss
```

---

## Time complexity

Let `N` be the number of cows.

We scan the circle once to build runs, and once more to process the boundaries.

So the total time complexity is:

```text
O(N)
```

The memory usage is also:

```text
O(N)
```

This is fast enough for the constraints.

---

## JavaScript solution

The repository includes `solution.js`, which contains the implementation with very detailed comments.

---

## How to run

Make sure you have Node.js installed.

Then run:

```bash
node solution.js < input.txt
```

---

## Example

### Input

```text
9 5
RRRLRRLLR
5 8 4 9 3 4 9 5 4
```

### Output

```text
38
```

---

## How to create a GitHub repository with this

### 1. Create a new folder and place the files inside it

Put these files into one folder:

- `README.md`
- `solution.js`

### 2. Initialize Git

```bash
git init
```

### 3. Add the files

```bash
git add README.md solution.js
```

### 4. Commit them

```bash
git commit -m "Add USACO Milk Exchange JavaScript solution"
```

### 5. Create a new repository on GitHub

On GitHub:

- click **New repository**
- give it a name such as `usaco-milk-exchange`
- create the repository

### 6. Connect your local repository to GitHub

Replace `YOUR_USERNAME` with your GitHub username:

```bash
git remote add origin https://github.com/YOUR_USERNAME/usaco-milk-exchange.git
```

### 7. Push your code

```bash
git branch -M main
git push -u origin main
```

---

## Files in this repository

- `README.md` — explanation of the solution
- `solution.js` — runnable Node.js implementation with very detailed comments
