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
  Divider,
  Chip,
  CircularProgress,
} from '@mui/material';
import { CheckCircle, ShoppingCart, Receipt } from '@mui/icons-material';
import { Link, useParams } from 'react-router-dom';
import { getOrderByNumber } from '../services/orderApi';

const OrderConfirmationPage = () => {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await getOrderByNumber(orderNumber);
        setOrder(data);
      } catch (err) {
        console.error('Failed to fetch order:', err);
        setError(err.userMessage || 'Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderNumber]);

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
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
          </Toolbar>
        </AppBar>
        <Container maxWidth="md" sx={{ py: 4 }}>
          <Alert severity="error">{error}</Alert>
          <Button component={Link} to="/" sx={{ mt: 2 }}>
            Return to Shop
          </Button>
        </Container>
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
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />

          <Typography variant="h4" gutterBottom fontWeight={600}>
            Order Confirmed!
          </Typography>

          <Typography variant="body1" color="text.secondary" gutterBottom>
            Thank you for your purchase. We've sent a confirmation email to your inbox.
          </Typography>

          <Box sx={{ my: 3 }}>
            <Typography variant="subtitle1" color="text.secondary">
              Order Number
            </Typography>
            <Typography variant="h5" fontWeight={700} color="primary">
              {order?.orderNumber}
            </Typography>
          </Box>

          <Chip
            label={order?.status}
            color="primary"
            sx={{ mb: 3 }}
          />

          <Divider sx={{ my: 3 }} />

          {/* Order Details */}
          <Box sx={{ textAlign: 'left', mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Order Details
            </Typography>

            {order?.items?.map((item) => (
              <Box
                key={item.id}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  py: 1,
                  borderBottom: 1,
                  borderColor: 'divider',
                }}
              >
                <Box>
                  <Typography>{item.productName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Qty: {item.quantity} @ ${item.price?.toFixed(2)}
                  </Typography>
                </Box>
                <Typography fontWeight={600}>
                  ${item.lineTotal?.toFixed(2)}
                </Typography>
              </Box>
            ))}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6" fontWeight={700} color="primary">
                ${order?.totalAmount?.toFixed(2)}
              </Typography>
            </Box>
          </Box>

          {/* Shipping Address */}
          {order?.shippingAddress && (
            <Box sx={{ textAlign: 'left', mb: 3 }}>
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
            </Box>
          )}

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              component={Link}
              to="/"
              startIcon={<ShoppingCart />}
            >
              Continue Shopping
            </Button>
            <Button
              variant="outlined"
              component={Link}
              to="/orders"
              startIcon={<Receipt />}
            >
              View All Orders
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default OrderConfirmationPage;
