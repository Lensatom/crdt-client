import { useState } from "react"

type ITriggers = "SHIFT_OP"

interface IQueue {
  awaiting: ITriggers,
  operation: (...args: any[]) => any
}

export const useQueue = () => {
  const [queue, setQueue] = useState<IQueue[]>([])
  const [triggers, setTriggers] = useState<ITriggers[]>([]);

  const enqueue = ({ awaiting, operation }: IQueue) => {
    if (triggers.includes(awaiting)) {
      console.log("enquing...")
      setQueue((prev) => {
        return [...prev, { awaiting, operation }]
      })
    } else {
      operation()
    }
  }

  const resolveQueue = (awaiting: ITriggers) => {
    setQueue((prev) => {
      const toExecute: IQueue[] = []
      const nextQueue: IQueue[] = []

      for (let i = 0; i < prev.length; i++) {
        const operation = prev[i]
        if (operation.awaiting === awaiting) {
          console.log(queue)
          console.log("dequing...")
          toExecute.push(operation)
        } else {
          nextQueue.push(operation)
        }
      }

      toExecute.forEach((operation) => {
        operation.operation()
      })

      return nextQueue
    })
    setTriggers((prev) => {
      return prev.filter((trigger) => trigger !== awaiting)
    })
    return true
  }

  const addTrigger = (trigger: ITriggers) => {
    setTriggers((prev) => {
      return [...prev, trigger]
    })
  }

  return {
    enqueue,
    resolveQueue,
    addTrigger
  }
}