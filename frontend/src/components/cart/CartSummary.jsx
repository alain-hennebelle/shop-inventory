import { Box, Typography, Button, Paper, Divider } from '@mui/material';
import { ShoppingCart, ArrowForward } from '@mui/icons-material';
import { Link } from 'react-router-dom';

const CartSummary = ({ subtotal = 0, itemCount = 0, showCheckoutButton = true }) => {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom fontWeight={600}>
        Order Summary
      </Typography>

      <Box sx={{ my: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography color="text.secondary">Items ({itemCount})</Typography>
          <Typography>${subtotal.toFixed(2)}</Typography>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography color="text.secondary">Shipping</Typography>
          <Typography color="success.main">Free</Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6">Total</Typography>
        <Typography variant="h6" fontWeight={700} color="primary">
          ${subtotal.toFixed(2)}
        </Typography>
      </Box>

      {showCheckoutButton && (
        <Button
          variant="contained"
          size="large"
          fullWidth
          component={Link}
          to="/checkout"
          endIcon={<ArrowForward />}
          disabled={itemCount === 0}
        >
          Proceed to Checkout
        </Button>
      )}

      <Button
        variant="outlined"
        fullWidth
        component={Link}
        to="/"
        startIcon={<ShoppingCart />}
        sx={{ mt: 2 }}
      >
        Continue Shopping
      </Button>
    </Paper>
  );
};

export default CartSummary;
