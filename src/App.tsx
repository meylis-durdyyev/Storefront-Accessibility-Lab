import { useEffect, useRef, useState, type FormEvent } from "react"

const products = [
  { id: "kit", name: "Arduino starter kit", category: "Electronics", price: 29 },
  { id: "notebook", name: "Grid notebook", category: "Stationery", price: 6 },
  { id: "cable", name: "Braided USB cable", category: "Electronics", price: 9 },
]
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const labels = { name: "Full name", email: "Email address" }
type Field = keyof typeof labels
type Errors = Partial<Record<Field, string>>

export function App() {
  const [query, setQuery] = useState("")
  const [cart, setCart] = useState<Record<string, number>>({})
  const [announcement, setAnnouncement] = useState({ number: 0, text: "" })
  const [step, setStep] = useState<"shop" | "checkout" | "done">("shop")
  const [values, setValues] = useState({ name: "", email: "" })
  const [errors, setErrors] = useState<Errors>({})
  const [attempt, setAttempt] = useState(0)
  const opener = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const summary = useRef<HTMLDivElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const emailInput = useRef<HTMLInputElement>(null)
  const matches = products.filter((product) => (product.name + " " + product.category).toLowerCase().includes(query.trim().toLowerCase()))
  const inCart = products.filter((product) => cart[product.id] > 0)
  const count = inCart.reduce((sum, product) => sum + cart[product.id], 0)
  const total = inCart.reduce((sum, product) => sum + product.price * cart[product.id], 0)

  useEffect(() => {
    if (step !== "shop") heading.current?.focus()
  }, [step])
  useEffect(() => {
    if (attempt) summary.current?.focus()
  }, [attempt])

  function announce(text: string) {
    setAnnouncement((previous) => ({ number: previous.number + 1, text }))
  }

  function add(id: string, name: string) {
    setCart((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }))
    announce(`${name} added to cart.`)
  }

  function closeCart() {
    dialog.current?.close()
    opener.current?.focus()
  }

  function placeOrder(event: FormEvent) {
    event.preventDefault()
    const next: Errors = {}
    if (!values.name.trim()) next.name = "Enter your full name."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Enter an email address like name@example.com."
    setErrors(next)
    if (Object.keys(next).length) {
      setAttempt((value) => value + 1)
      return
    }
    setStep("done")
  }

  return <div className="shell">
    <a className="skip" href="#main">Skip to main content</a>
    <header className="shop-header">
      <div><p className="brand">X MARKET / ACCESSIBILITY LAB</p><h1>Workshop supplies</h1></div>
      {step === "shop" && <button type="button" ref={opener} onClick={() => dialog.current?.showModal()}>Cart ({count})</button>}
    </header>
    <main id="main" tabIndex={-1}>
      <p className="sr-only" role="status"><span key={announcement.number}>{announcement.text}</span></p>
      {step === "shop" && <section className="workbench" aria-labelledby="products">
        <h2 id="products">Browse products</h2>
        <label className="search">Search products <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <p role="status">{matches.length} {matches.length === 1 ? "product" : "products"} found</p>
        <ul className="product-grid">
          {matches.map((product) => <li key={product.id} className="record">
            <p className="muted">{product.category}</p><h3>{product.name}</h3><p>{money.format(product.price)}</p>
            <button type="button" className="primary" aria-label={`Add ${product.name} to cart`} onClick={() => add(product.id, product.name)}>Add to cart</button>
          </li>)}
        </ul>
      </section>}
      {step === "checkout" && <section className="workbench" aria-labelledby="checkout-title">
        <h2 ref={heading} id="checkout-title" tabIndex={-1}>Checkout</h2>
        <p>Practice order · {count} {count === 1 ? "item" : "items"} · {money.format(total)}</p>
        {Object.keys(errors).length > 0 && <div className="summary" ref={summary} tabIndex={-1} aria-labelledby="errors-title" role="region">
          <h3 id="errors-title">Check your details</h3>
          <ul>{(Object.keys(errors) as Field[]).map((field) => <li key={field}>
            <a href={`#${field}`} onClick={(event) => { event.preventDefault(); (field === "name" ? nameInput : emailInput).current?.focus() }}>
              {errors[field]}
            </a>
          </li>)}</ul>
        </div>}
        <form noValidate onSubmit={placeOrder}>
          <div className="checkout-fields">
            {(Object.keys(labels) as Field[]).map((field) => <label key={field}>{labels[field]} (required)
              <input ref={field === "name" ? nameInput : emailInput} id={field} name={field} required
                type={field === "name" ? "text" : "email"} autoComplete={field === "name" ? "name" : "email"}
                aria-invalid={Boolean(errors[field])} aria-describedby={errors[field] ? `${field}-error` : undefined}
                value={values[field]} onChange={(event) => setValues({ ...values, [field]: event.target.value })} />
              {errors[field] && <span className="field-error" id={`${field}-error`}>{errors[field]}</span>}
            </label>)}
          </div>
          <button type="submit" className="primary">Place practice order</button>
        </form>
      </section>}
      {step === "done" && <section className="workbench" aria-labelledby="done">
        <h2 ref={heading} id="done" tabIndex={-1}>Practice order complete</h2>
        <p>No payment was taken. The details you entered stayed in this page.</p>
        <button type="button" onClick={() => { setCart({}); setValues({ name: "", email: "" }); setStep("shop") }}>Start again</button>
      </section>}
      <details className="guide"><summary>Accessibility walkthrough</summary>
        <ol>
          <li>Press Tab first. The skip link takes you to the store content.</li>
          <li>Search and add an item. A status message announces the change while focus stays on the button.</li>
          <li>Open the cart. Press Escape to close it and return focus to the Cart button.</li>
          <li>In checkout, leave email empty. The error summary takes focus and links to the field, while your name stays entered.</li>
        </ol>
      </details>
    </main>
    <dialog ref={dialog} aria-labelledby="cart-title" onCancel={(event) => { event.preventDefault(); closeCart() }}>
      <div className="step-head"><h2 id="cart-title">Your cart</h2><button type="button" autoFocus onClick={closeCart}>Close cart</button></div>
      {inCart.length ? <ul>{inCart.map((product) => <li key={product.id}>{cart[product.id]} × {product.name}</li>)}</ul> : <p>Your cart is empty.</p>}
      <p>Total {money.format(total)}</p>
      <button type="button" className="primary" disabled={!count} onClick={() => { dialog.current?.close(); setStep("checkout") }}>Go to checkout</button>
    </dialog>
  </div>
}
