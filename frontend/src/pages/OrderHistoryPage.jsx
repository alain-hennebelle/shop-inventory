import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Alert,
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  CircularProgress,
  Button,
} from '@mui/material';
import { ShoppingCart, Person, ArrowBack } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import OrderCard from '../components/orders/OrderCard';
import { getOrders } from '../services/orderApi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { itemCount } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/orders');
      return;
    }

    const fetchOrders = async () => {
      try {
        const data = await getOrders();
        setOrders(data);
      } catch (err) {
        console.error('Failed to fetch orders:', err);
        setError(err.userMessage || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated, navigate]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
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
          <IconButton color="inherit" component={Link} to="/orders">
            <Person />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          component={Link}
          to="/"
          sx={{ mb: 3 }}
        >
          Back to Shop
        </Button>

        <Typography variant="h4" component="h1" gutterBottom fontWeight={600}>
          My Orders
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : orders.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No orders yet
            </Typography>
            <Typography color="text.secondary" gutterBottom>
              When you place orders, they will appear here.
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
          <Box>
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default OrderHistoryPage;
