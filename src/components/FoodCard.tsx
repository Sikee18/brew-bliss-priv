import type { MenuItem } from "../types/menu";
import { formatInrPrice } from "../utils/table";
import { VegIndicator } from "./VegIndicator";
import { useCart } from "../context/CartContext";
import "./FoodCard.css";

interface FoodCardProps {
  item: MenuItem;
}

export function FoodCard({ item }: FoodCardProps) {
  const { addToCart, cartItems } = useCart();

  const cartItem = cartItems.find((cartItem) => cartItem.item.id === item.id);

  return (
    <article className="bb-food-card">
      <div className="bb-food-card__media">
        <img
          src={item.image}
          alt={item.imageAlt}
          className="bb-food-card__image"
          loading="lazy"
        />
      </div>

      <div className="bb-food-card__body">
        <div className="bb-food-card__header">
          <h3 className="bb-food-card__title">{item.name}</h3>
          <VegIndicator dietary={item.dietary} />
        </div>

        <p className="bb-food-card__description">{item.description}</p>

        <div className="bb-food-card__footer">
          <span className="bb-food-card__price">
            {formatInrPrice(item.price)}
          </span>
          <span className="bb-food-card__diet-text">
            {item.dietary === "veg" ? "Veg" : "Non-Veg"}
          </span>
        </div>

        <button
          type="button"
          className="bb-food-card__add-button"
          onClick={() => addToCart(item)}
        >
          {cartItem ? `Add More (${cartItem.quantity})` : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
