-- ============================================================
-- FoodieHub Seed Data (Idempotent)
-- Default Credentials:
--   Admin:    admin@foodiehub.com / Admin@123
--   Customer: customer@foodiehub.com / Customer@123
-- ============================================================

USE foodiehub;

-- 1. Roles
INSERT IGNORE INTO roles (id, name, description) VALUES
  (1, 'customer', 'Standard customer account'),
  (2, 'admin', 'Platform administrator');

-- 2. Users (bcrypt hashes with cost 12)
INSERT IGNORE INTO users (id, role_id, full_name, email, password_hash, phone, is_active) VALUES
  (1, 2, 'FoodieHub Admin', 'admin@foodiehub.com', '$2a$12$b4byM0g8Ti0w6Ddgvw21vu2CMx4J59z6ob1HSFY9pv3nOt.vkj78W', '+1-555-0100', 1),
  (2, 1, 'Alex Rivera', 'customer@foodiehub.com', '$2a$12$kBrkpk1QPNWIad.4i/XPp.HmbwPsURLoJk/rL9AQCUcdpEYnPMiMO', '+1-555-0142', 1);

-- 3. Default Carts & Sample Address
INSERT IGNORE INTO carts (id, user_id) VALUES
  (1, 1),
  (2, 2);

INSERT IGNORE INTO addresses (id, user_id, label, street_address, apartment, city, state, postal_code, country, is_default) VALUES
  (1, 2, 'Home', '742 Evergreen Terrace', 'Apt 4B', 'Austin', 'TX', '78701', 'United States', 1);

-- 4. Restaurants
INSERT IGNORE INTO restaurants (id, name, slug, description, cuisine_type, phone, email, address, city, image_url, rating, delivery_time_mins, min_order_amount, is_active) VALUES
  (1, 'Urban Grill & Burger Co.', 'urban-grill-burger-co', 'Hand-smashed prime beef burgers, crispy fries, and house-made shakes.', 'American', '+1-555-0201', 'hello@urbangrill.local', '120 Congress Ave', 'Austin', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80', 4.80, 25, 10.00, 1),
  (2, 'Bella Napoli Trattoria', 'bella-napoli-trattoria', 'Wood-fired Neapolitan pizzas and fresh handmade pasta.', 'Italian', '+1-555-0202', 'ciao@bellanapoli.local', '415 South Lamar Blvd', 'Austin', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80', 4.75, 30, 12.00, 1),
  (3, 'Sakana Sushi Bar', 'sakana-sushi-bar', 'Chef-crafted nigiri, signature maki rolls, and warm ramen bowls.', 'Japanese', '+1-555-0203', 'orders@sakanasushi.local', '809 East 6th St', 'Austin', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80', 4.90, 35, 15.00, 1),
  (4, 'Spice Route Kitchen', 'spice-route-kitchen', 'Aromatic curries, tandoori classics, and freshly baked garlic naan.', 'Indian', '+1-555-0204', 'namaste@spiceroute.local', '2210 Guadalupe St', 'Austin', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80', 4.70, 35, 12.00, 1);

-- 5. Categories
INSERT IGNORE INTO categories (id, name, slug, description, image_url, is_active) VALUES
  (1, 'Burgers', 'burgers', 'Juicy smash burgers and gourmet sandwiches', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80', 1),
  (2, 'Pizza', 'pizza', 'Wood-fired artisan pizzas', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80', 1),
  (3, 'Sushi & Asian', 'sushi-asian', 'Fresh sushi rolls, sashimi, and ramen', 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=400&q=80', 1),
  (4, 'Indian', 'indian', 'Rich curries, biryanis, and tandoori specials', 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=400&q=80', 1),
  (5, 'Desserts', 'desserts', 'Sweet treats, cakes, and pastries', 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=400&q=80', 1),
  (6, 'Beverages', 'beverages', 'Craft sodas, iced teas, and shakes', 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=400&q=80', 1);

-- 6. Food Items
INSERT IGNORE INTO food_items (id, restaurant_id, category_id, name, slug, description, price, discount_price, is_vegetarian, is_vegan, is_spicy, is_available, is_featured, prep_time_mins, rating) VALUES
  (1, 1, 1, 'Truffle Mushroom Smash Burger', 'truffle-mushroom-smash-burger', 'Double Wagyu beef patty, roasted cremini mushrooms, aged gruyere, and black truffle aioli on brioche.', 15.99, 13.99, 0, 0, 0, 1, 1, 18, 4.90),
  (2, 1, 1, 'Crispy Nashville Hot Chicken', 'crispy-nashville-hot-chicken', 'Buttermilk fried chicken thigh tossed in Nashville chili oil with dill pickles and slaw.', 13.49, NULL, 0, 0, 1, 1, 1, 16, 4.75),
  (3, 1, 6, 'Salted Caramel Milkshake', 'salted-caramel-milkshake', 'Hand-spun vanilla bean ice cream blended with sea salt caramel and whipped cream.', 6.49, NULL, 1, 0, 0, 1, 0, 8, 4.80),
  (4, 2, 2, 'Margherita DOP Pizza', 'margherita-dop-pizza', 'San Marzano tomatoes, fior di latte mozzarella, fresh sweet basil, and extra virgin olive oil.', 16.50, NULL, 1, 0, 0, 1, 1, 20, 4.85),
  (5, 2, 2, 'Spicy Diavola Pepperoni', 'spicy-diavola-pepperoni', 'Crispy cup-and-char pepperoni, Calabrian chili honey, mozzarella, and oregano.', 18.99, 16.99, 0, 0, 1, 1, 1, 22, 4.80),
  (6, 2, 5, 'Classic Tiramisu', 'classic-tiramisu', 'Espresso-soaked ladyfingers layered with whipped mascarpone cream and cocoa.', 8.50, NULL, 1, 0, 0, 1, 0, 10, 4.90),
  (7, 3, 3, 'Dragon Roll', 'dragon-roll', 'Shrimp tempura and cucumber topped with seared avocado, eel sauce, and toasted sesame.', 16.99, NULL, 0, 0, 0, 1, 1, 20, 4.95),
  (8, 3, 3, 'Tonkotsu Ramen', 'tonkotsu-ramen', 'Rich 18-hour pork bone broth, chashu pork belly, soft-boiled ajitama egg, and scallions.', 15.49, NULL, 0, 0, 0, 1, 1, 25, 4.85),
  (9, 3, 3, 'Spicy Avocado Maki', 'spicy-avocado-maki', 'Fresh Hass avocado, cucumber, and spicy sriracha mayo wrapped in seasoned nori.', 9.99, NULL, 1, 1, 1, 1, 0, 12, 4.65),
  (10, 4, 4, 'Butter Chicken & Garlic Naan', 'butter-chicken-garlic-naan', 'Tandoori chicken simmered in velvety tomato-fenugreek cream sauce, served with warm garlic naan.', 17.49, 15.49, 0, 0, 0, 1, 1, 25, 4.85),
  (11, 4, 4, 'Paneer Tikka Masala', 'paneer-tikka-masala', 'Char-grilled cottage cheese cubes in spiced masala gravy with basmati rice.', 15.99, NULL, 1, 0, 1, 1, 0, 22, 4.75),
  (12, 4, 6, 'Mango Lassi', 'mango-lassi', 'Chilled Alphonso mango yogurt smoothie with a hint of cardamom.', 5.49, NULL, 1, 0, 0, 1, 0, 5, 4.90);

-- 7. Food Images
INSERT IGNORE INTO food_images (id, food_item_id, image_url, alt_text, is_primary, display_order) VALUES
  (1, 1, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', 'Truffle Mushroom Smash Burger', 1, 0),
  (2, 2, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', 'Crispy Nashville Hot Chicken', 1, 0),
  (3, 3, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80', 'Salted Caramel Milkshake', 1, 0),
  (4, 4, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80', 'Margherita DOP Pizza', 1, 0),
  (5, 5, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80', 'Spicy Diavola Pepperoni', 1, 0),
  (6, 6, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80', 'Classic Tiramisu', 1, 0),
  (7, 7, 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=800&q=80', 'Dragon Roll', 1, 0),
  (8, 8, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80', 'Tonkotsu Ramen', 1, 0),
  (9, 9, 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=800&q=80', 'Spicy Avocado Maki', 1, 0),
  (10, 10, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80', 'Butter Chicken & Garlic Naan', 1, 0),
  (11, 11, 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80', 'Paneer Tikka Masala', 1, 0),
  (12, 12, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=80', 'Mango Lassi', 1, 0);

-- 8. Sample Reviews
INSERT IGNORE INTO reviews (id, user_id, restaurant_id, food_item_id, rating, comment) VALUES
  (1, 2, 1, 1, 5, 'Best truffle smash burger in town. Arrived piping hot!'),
  (2, 2, 2, 4, 5, 'Authentic Neapolitan crust and fresh basil.');
