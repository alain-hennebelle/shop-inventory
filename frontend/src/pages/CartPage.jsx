import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  Alert,
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  Divider,
} from '@mui/material';
import { ShoppingCart, ArrowBack, Delete, Person } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CartPage = () => {
  const { items, itemCount, subtotal, loading, error, updateQuantity, removeItem, clearCart } = useCart();
  const { isAuthenticated } = useAuth();

  const handleUpdateQuantity = async (itemId, quantity) => {
    await updateQuantity(itemId, quantity);
  };

  const handleRemoveItem = async (itemId) => {
    await removeItem(itemId);
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      await clearCart();
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      {/* Header */}
      <AppBar position="sticky" color="default" elevation={1}>
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{ flexGrow: 1, textDecoration: 'none', color: 'primary.main', fontWeight: 700 }}
          >
            Inventory Shop
          </Typography>
          <IconButton color="inherit" component={Link} to="/cart">
            <Badge badgeContent={itemCount} color="primary">
              <ShoppingCart />
            </Badge>
          </IconButton>
          {isAuthenticated && (
            <IconButton color="inherit" component={Link} to="/orders">
              <Person />
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Back Button */}
        <Button
          startIcon={<ArrowBack />}
          component={Link}
          to="/"
          sx={{ mb: 3 }}
        >
          Continue Shopping
        </Button>

        <Typography variant="h4" component="h1" gutterBottom fontWeight={600}>
          Shopping Cart
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {items.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <ShoppingCart sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Your cart is empty
            </Typography>
            <Typography color="text.secondary" gutterBottom>
              Looks like you haven't added any items to your cart yet.
            </Typography>
            <Button
              variant="contained"
              component={Link}
              to="/"
              sx={{ mt: 2 }}
            >
              Start Shopping
            </Button>
          </Box>
        ) : (
          <Grid container spacing={4}>
            {/* Cart Items */}
            <Grid item xs={12} md={8}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" color="text.secondary">
                  {itemCount} item{itemCount !== 1 ? 's' : ''} in cart
                </Typography>
                <Button
                  color="error"
                  startIcon={<Delete />}
                  onClick={handleClearCart}
                  size="small"
                >
                  Clear Cart
                </Button>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {items.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemove={handleRemoveItem}
                    loading={loading}
                  />
                ))}
              </Box>
            </Grid>

            {/* Order Summary */}
            <Grid item xs={12} md={4}>
              <CartSummary subtotal={subtotal} itemCount={itemCount} />

              {!isAuthenticated && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <Link to="/login" style={{ color: 'inherit', fontWeight: 600 }}>
                      Sign in
                    </Link>{' '}
                    to save your cart and checkout
                  </Typography>
                </Alert>
              )}
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default CartPage;
