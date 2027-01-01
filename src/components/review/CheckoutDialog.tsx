import type { Ref } from 'react'

interface Props {
  ref: Ref<HTMLDialogElement>
  total: string
}

export function CheckoutDialog({ ref, total }: Props) {
  return (
    <dialog ref={ref} className="dialog" aria-labelledby="checkout-title">
      <h2 id="checkout-title">Your system is ready</h2>
      <p>
        Your bundle comes to <strong>{total}</strong>. This is a prototype, so checkout stops here
        and nothing is charged.
      </p>
      <form method="dialog">
        <button className="checkout">Back to my system</button>
      </form>
    </dialog>
  )
}
