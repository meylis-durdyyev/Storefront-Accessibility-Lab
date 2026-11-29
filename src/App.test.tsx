// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { App } from "./App"

test("announces a cart addition, restores focus, and recovers from validation", () => {
  const { container } = render(<App />)
  const dialog = container.querySelector("dialog")!
  dialog.showModal = vi.fn(() => dialog.setAttribute("open", ""))
  dialog.close = vi.fn(() => dialog.removeAttribute("open"))

  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Arduino" } })
  expect(screen.getByText("1 product found")).toBeTruthy()
  const add = screen.getByRole("button", { name: /Add Arduino/ })
  add.focus()
  fireEvent.click(add)
  expect(screen.getByText("Arduino starter kit added to cart.")).toBeTruthy()
  expect(document.activeElement).toBe(add)

  const opener = screen.getByRole("button", { name: "Cart (1)" })
  fireEvent.click(opener)
  fireEvent(dialog, new Event("cancel", { cancelable: true }))
  expect(dialog.open).toBe(false)
  expect(document.activeElement).toBe(opener)
  fireEvent.click(opener)
  fireEvent.click(screen.getByRole("button", { name: "Go to checkout" }))
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Checkout" }))

  const name = screen.getByRole("textbox", { name: /Full name/ }) as HTMLInputElement
  const email = screen.getByRole("textbox", { name: /Email address/ })
  fireEvent.change(name, { target: { value: "Sample Shopper" } })
  fireEvent.click(screen.getByRole("button", { name: "Place practice order" }))
  expect(document.activeElement).toBe(screen.getByRole("region", { name: "Check your details" }))
  fireEvent.click(screen.getByRole("link", { name: /Enter an email address/ }))
  expect(document.activeElement).toBe(email)
  expect(name.value).toBe("Sample Shopper")
  fireEvent.change(email, { target: { value: "test@example.com" } })
  fireEvent.click(screen.getByRole("button", { name: "Place practice order" }))
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Practice order complete" }))
})
