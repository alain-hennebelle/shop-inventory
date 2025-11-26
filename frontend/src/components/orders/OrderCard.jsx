import {
  Paper,
  Box,
  Typography,
  Chip,
  Button,
  Divider,
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import { Link } from 'react-router-dom';

const statusColors = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  PROCESSING: 'info',
  SHIPPED: 'primary',
  DELIVERED: 'success',
  CANCELLED: 'error',
};

const OrderCard = ({ order }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Paper sx={{ p: 3, mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="subtitle2" color="text.secondary">
            Order #{order.orderNumber}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Placed on {formatDate(order.createdAt)}
          </Typography>
        </Box>

        <Chip
          label={order.status}
          color={statusColors[order.status] || 'default'}
          size="small"
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="body2" color="text.secondary">
            {order.itemCount} item{order.itemCount !== 1 ? 's' : ''}
          </Typography>
          <Typography variant="h6" fontWeight={600}>
            ${order.totalAmount?.toFixed(2)}
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<Visibility />}
          component={Link}
          to={`/orders/${order.id}`}
          size="small"
        >
          View Details
        </Button>
      </Box>
    </Paper>
  );
};

export default OrderCard;
