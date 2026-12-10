import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { img, inr } from '../api.js';

export default function Cart() {
  const { items, setQty, remove, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="empty">
        <h2>Your cart is empty</h2>
        <Link to="/shop" className="btn">Continue shopping</Link>
      </div>
    );
  }

  return (
    <>
      <h2>Your cart</h2>
      <div className="cart">
        <div className="cart-items">
          {items.map((i) => (
            <div key={i.id} className="card cart-row">
              <img src={img(i.image)} alt={i.name} />
              <div className="grow">
                <Link to={`/product/${i.slug}`} className="pc-name">{i.name}</Link>
                <div className="muted">{inr(i.price)}</div>
                <button className="link-btn" onClick={() => remove(i.id)}>Remove</button>
              </div>
              <div className="qty">
                <button onClick={() => setQty(i.id, i.qty - 1)}>−</button>
                <span>{i.qty}</span>
                <button onClick={() => setQty(i.id, i.qty + 1)}>+</button>
              </div>
              <b className="line-total">{inr(i.price * i.qty)}</b>
            </div>
          ))}
        </div>

        <aside className="card summary">
          <h3>Order summary</h3>
          <div className="row between"><span>Subtotal</span><b>{inr(total)}</b></div>
          <div className="row between muted"><span>Delivery</span><span>Confirmed on call</span></div>
          <hr />
          <div className="row between big"><span>Total</span><b>{inr(total)}</b></div>
          <Link to="/checkout" className="btn block">Proceed to checkout</Link>
        </aside>
      </div>
    </>
  );
}
