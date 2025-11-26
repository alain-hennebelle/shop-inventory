import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Alert,
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  Chip,
  Divider,
  CircularProgress,
  Grid,
} from '@mui/material';
import { ShoppingCart, Person, ArrowBack } from '@mui/icons-material';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getOrderById } from '../services/orderApi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const statusColors = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  PROCESSING: 'info',
  SHIPPED: 'primary',
  DELIVERED: 'success',
  CANCELLED: 'error',
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { itemCount } = useCart();
  const { isAuthenticated } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/orders');
      return;
    }

    const fetchOrder = async () => {
      try {
        const data = await getOrderById(id);
        setOrder(data);
      } catch (err) {
        console.error('Failed to fetch order:', err);
        setError(err.userMessage || 'Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, isAuthenticated, navigate]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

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

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          component={Link}
          to="/orders"
          sx={{ mb: 3 }}
        >
          Back to Orders
        </Button>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {order && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 3, mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                  <Box>
                    <Typography variant="h5" fontWeight={600}>
                      Order #{order.orderNumber}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Placed on {formatDate(order.createdAt)}
                    </Typography>
                  </Box>
                  <Chip
                    label={order.status}
                    color={statusColors[order.status] || 'default'}
                  />
                </Box>

                <Divider sx={{ my: 2 }} />

                <Typography variant="h6" gutterBottom>
                  Items
                </Typography>

                {order.items?.map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      display: 'flex',
                      gap: 2,
                      py: 2,
                      borderBottom: 1,
                      borderColor: 'divider',
                      alignItems: 'center',
                    }}
                  >
                    {item.productImageUrl && (
                      <Box
                        component="img"
                        src={item.productImageUrl}
                        alt={item.productName}
                        sx={{
                          width: 60,
                          height: 60,
                          objectFit: 'cover',
                          borderRadius: 1,
                        }}
                      />
                    )}
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography fontWeight={600}>{item.productName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        SKU: {item.productSku}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        ${item.price?.toFixed(2)} x {item.quantity}
                      </Typography>
                    </Box>
                    <Typography fontWeight={600}>
                      ${item.lineTotal?.toFixed(2)}
                    </Typography>
                  </Box>
                ))}
              </Paper>

              {/* Shipping Address */}
              {order.shippingAddress && (
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Shipping Address
                  </Typography>
                  <Typography>{order.shippingAddress.fullName}</Typography>
                  <Typography>{order.shippingAddress.addressLine1}</Typography>
                  {order.shippingAddress.addressLine2 && (
                    <Typography>{order.shippingAddress.addressLine2}</Typography>
                  )}
                  <Typography>
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                  </Typography>
                  <Typography>{order.shippingAddress.country}</Typography>
                  {order.shippingAddress.phone && (
                    <Typography color="text.secondary">
                      Phone: {order.shippingAddress.phone}
                    </Typography>
                  )}
                </Paper>
              )}
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Order Summary
                </Typography>

                <Box sx={{ my: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography color="text.secondary">Subtotal</Typography>
                    <Typography>${order.subtotal?.toFixed(2)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography color="text.secondary">Shipping</Typography>
                    <Typography>
                      {order.shippingCost > 0 ? `$${order.shippingCost.toFixed(2)}` : 'Free'}
                    </Typography>
                  </Box>
                  {order.tax > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography color="text.secondary">Tax</Typography>
                      <Typography>${order.tax.toFixed(2)}</Typography>
                    </Box>
                  )}
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">Total</Typography>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    ${order.totalAmount?.toFixed(2)}
                  </Typography>
                </Box>

                {order.notes && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Order Notes
                    </Typography>
                    <Typography>{order.notes}</Typography>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default OrderDetailPage;
