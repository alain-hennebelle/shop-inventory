import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  Typography,
  Box,
  Chip,
  IconButton,
  CircularProgress,
  Divider,
} from '@mui/material';
import { Close as CloseIcon, Warning as WarningIcon } from '@mui/icons-material';
import { useInventory } from '../context/InventoryContext';

function LowStockAlerts({ open, onClose }) {
  const { fetchLowStockItems, fetchOutOfStockItems } = useInventory();
  const [lowStockItems, setLowStockItems] = useState([]);
  const [outOfStockItems, setOutOfStockItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadAlerts();
    }
  }, [open]);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const [lowStock, outOfStock] = await Promise.all([
        fetchLowStockItems(),
        fetchOutOfStockItems(),
      ]);
      setLowStockItems(lowStock || []);
      setOutOfStockItems(outOfStock || []);
    } catch (error) {
      console.error('Failed to load alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const AlertItem = ({ item, isOutOfStock }) => (
    <>
      <ListItem
        sx={{
          bgcolor: isOutOfStock ? 'error.lighter' : 'warning.lighter',
          mb: 1,
          borderRadius: 1,
        }}
      >
        <ListItemText
          primary={
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="subtitle1">{item.name}</Typography>
              <Chip
                label={isOutOfStock ? 'Out of Stock' : 'Low Stock'}
                color={isOutOfStock ? 'error' : 'warning'}
                size="small"
              />
            </Box>
          }
          secondary={
            <Box sx={{ mt: 1 }}>
              <Typography variant="body2" color="textSecondary">
                SKU: {item.sku}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Current Quantity: {item.quantity}
                {item.reorderLevel && ` | Reorder Level: ${item.reorderLevel}`}
              </Typography>
              {item.category && (
                <Typography variant="body2" color="textSecondary">
                  Category: {item.category}
                </Typography>
              )}
            </Box>
          }
        />
      </ListItem>
    </>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <WarningIcon color="warning" />
            <Typography variant="h6">Stock Alerts</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {outOfStockItems.length > 0 && (
              <Box mb={3}>
                <Typography variant="h6" color="error" gutterBottom>
                  Out of Stock ({outOfStockItems.length})
                </Typography>
                <List>
                  {outOfStockItems.map((item) => (
                    <AlertItem key={item.id} item={item} isOutOfStock />
                  ))}
                </List>
              </Box>
            )}

            {lowStockItems.length > 0 && (
              <Box>
                <Typography variant="h6" color="warning.main" gutterBottom>
                  Low Stock ({lowStockItems.length})
                </Typography>
                <List>
                  {lowStockItems.map((item) => (
                    <AlertItem key={item.id} item={item} isOutOfStock={false} />
                  ))}
                </List>
              </Box>
            )}

            {outOfStockItems.length === 0 && lowStockItems.length === 0 && (
              <Box textAlign="center" py={4}>
                <Typography variant="body1" color="textSecondary">
                  No stock alerts at this time
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                  All items are sufficiently stocked
                </Typography>
              </Box>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

export default LowStockAlerts;
