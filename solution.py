import sys


def main() -> None:
    data = sys.stdin.buffer.read().split()
    if not data:
        return

    ptr = 0
    n = int(data[ptr]); ptr += 1
    m = int(data[ptr]); ptr += 1
    s = data[ptr].decode(); ptr += 1

    a = list(map(int, data[ptr:ptr + n]))

    total_milk = sum(a)
    if ("L" not in s) or ("R" not in s):
        sys.stdout.write(str(total_milk) + "\n")
        return

    # Choose a run boundary in the circular string.
    start = 0
    while start < n and s[start] == s[(start - 1) % n]:
        start += 1

    if start == n:
        sys.stdout.write(str(total_milk) + "\n")
        return

    run_chars: list[str] = []
    run_sums: list[int] = []
    run_first_caps: list[int] = []
    run_last_caps: list[int] = []

    processed = 0
    idx = start
    while processed < n:
        ch = s[idx]
        run_sum = 0
        first_cap: int | None = None
        last_cap: int | None = None

        while processed < n and s[idx] == ch:
            cap = a[idx]
            if first_cap is None:
                first_cap = cap
            last_cap = cap
            run_sum += cap
            idx = (idx + 1) % n
            processed += 1

        run_chars.append(ch)
        run_sums.append(run_sum)
        run_first_caps.append(first_cap if first_cap is not None else 0)
        run_last_caps.append(last_cap if last_cap is not None else 0)

    total_loss = 0
    rc = len(run_chars)
    for i in range(rc):
        j = (i + 1) % rc
        if run_chars[i] == "R" and run_chars[j] == "L":
            left_source = run_sums[i] - run_last_caps[i]
            right_source = run_sums[j] - run_first_caps[j]
            total_loss += min(m, left_source) + min(m, right_source)

    sys.stdout.write(str(total_milk - total_loss) + "\n")


if __name__ == "__main__":
    main()
