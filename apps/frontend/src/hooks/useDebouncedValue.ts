import { useEffect, useState } from "react"

export function useDebouncedValue<Value>(value: Value, delayInMilliseconds: number) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedValue(value)
    }, delayInMilliseconds)

    return () => {
      clearTimeout(timeout)
    }
  }, [value, delayInMilliseconds])

  return debouncedValue
}
