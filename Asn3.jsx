import React, { useReducer, useMemo } from "react";

/* ---------------- DATA ---------------- */
const products = [
  { id: 1, name: "Laptop", price: 50000, stock: 5 },
  { id: 2, name: "Phone", price: 20000, stock: 10 },
];

/* ---------------- REDUCER ---------------- */
function cartReducer(cart, action) {
  switch (action.type) {
    case "ADD": {
      const item = action.product;
      const existing = cart.find(ci => ci.id === item.id);

      if (existing) {
        if (existing.quantity >= item.stock) return cart;
        return cart.map(ci =>
          ci.id === item.id
            ? { ...ci, quantity: ci.quantity + 1 }
            : ci
        );
      }

      return [...cart, { ...item, quantity: 1 }];
    }

    case "UPDATE_QTY": {
      const { id, qty, stock } = action;
      const clampedQty = Math.max(0, Math.min(qty, stock));

      if (clampedQty === 0)
        return cart.filter(ci => ci.id !== id);

      return cart.map(ci =>
        ci.id === id ? { ...ci, quantity: clampedQty } : ci
      );
    }

    case "REMOVE":
      return cart.filter(ci => ci.id !== action.id);

    default:
      return cart;
  }
}

/* ---------------- APP ---------------- */
export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, []);

  const totals = useMemo(() => {
    return {
      totalItems: cart.reduce((sum, i) => sum + i.quantity, 0),
      totalPrice: cart.reduce((sum, i) => sum + i.quantity * i.price, 0),
    };
  }, [cart]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Products</h2>
      {products.map(p => (
        <div key={p.id}>
          {p.name} - ₹{p.price}
          <button onClick={() => dispatch({ type: "ADD", product: p })}>
            Add to Cart
          </button>
        </div>
      ))}

      <h2>Cart</h2>
      {cart.length === 0 && <p>Cart is empty</p>}

      {cart.map(item => (
        <div key={item.id}>
          {item.name} (₹{item.price}) ×
          <input
            type="number"
            value={item.quantity}
            min="0"
            max={item.stock}
            onChange={e =>
              dispatch({
                type: "UPDATE_QTY",
                id: item.id,
                qty: Number(e.target.value),
                stock: item.stock,
              })
            }
          />
          <button onClick={() => dispatch({ type: "REMOVE", id: item.id })}>
            Remove
          </button>
        </div>
      ))}

      <h3>Total Items: {totals.totalItems}</h3>
      <h3>Total Price: ₹{totals.totalPrice}</h3>
    </div>
  );
}
