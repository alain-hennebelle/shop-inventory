import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  Box,
  Divider,
  TextField,
  IconButton,
  Chip,
} from '@mui/material';
import { Edit as EditIcon, Close as CloseIcon } from '@mui/icons-material';
import { useInventory } from '../context/InventoryContext';

function ItemDetails({ open, item, onClose, onEdit }) {
  const { updateItemQuantity } = useInventory();
  const [editingQuantity, setEditingQuantity] = useState(false);
  const [newQuantity, setNewQuantity] = useState(0);

  if (!item) return null;

  const handleQuantityEdit = () => {
    setNewQuantity(item.quantity);
    setEditingQuantity(true);
  };

  const handleQuantitySave = async () => {
    try {
      await updateItemQuantity(item.id, parseInt(newQuantity, 10));
      setEditingQuantity(false);
    } catch (error) {
      console.error('Failed to update quantity:', error);
    }
  };

  const handleQuantityCancel = () => {
    setEditingQuantity(false);
    setNewQuantity(item.quantity);
  };

  const getStockStatus = () => {
    if (item.quantity === 0) return { label: 'Out of Stock', color: 'error' };
    if (item.reorderLevel && item.quantity <= item.reorderLevel) {
      return { label: 'Low Stock', color: 'warning' };
    }
    return { label: 'In Stock', color: 'success' };
  };

  const status = getStockStatus();

  const InfoRow = ({ label, value }) => (
    <Box sx={{ mb: 2 }}>
      <Typography variant="caption" color="textSecondary" display="block">
        {label}
      </Typography>
      <Typography variant="body1">{value || 'N/A'}</Typography>
    </Box>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Item Details</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5">{item.name}</Typography>
              <Chip label={status.label} color={status.color} />
            </Box>
            <Divider />
          </Grid>

          <Grid item xs={12} sm={6}>
            <InfoRow label="SKU" value={item.sku} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <InfoRow label="Category" value={item.category} />
          </Grid>

          <Grid item xs={12}>
            <InfoRow label="Description" value={item.description} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="textSecondary" display="block">
                Quantity
              </Typography>
              {editingQuantity ? (
                <Box display="flex" gap={1} alignItems="center" mt={1}>
                  <TextField
                    type="number"
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(e.target.value)}
                    size="small"
                    inputProps={{ min: 0 }}
                    sx={{ width: '100px' }}
                  />
                  <Button size="small" onClick={handleQuantitySave} variant="contained">
                    Save
                  </Button>
                  <Button size="small" onClick={handleQuantityCancel}>
                    Cancel
                  </Button>
                </Box>
              ) : (
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography variant="body1">{item.quantity}</Typography>
                  <IconButton size="small" onClick={handleQuantityEdit}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Box>
              )}
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <InfoRow label="Price" value={`$${parseFloat(item.price).toFixed(2)}`} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <InfoRow label="Supplier" value={item.supplier} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <InfoRow label="Reorder Level" value={item.reorderLevel} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <InfoRow
              label="Total Value"
              value={`$${(parseFloat(item.price) * item.quantity).toFixed(2)}`}
            />
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          <Grid item xs={12} sm={6}>
            <InfoRow
              label="Created At"
              value={new Date(item.createdAt).toLocaleString()}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <InfoRow
              label="Updated At"
              value={new Date(item.updatedAt).toLocaleString()}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" onClick={() => onEdit(item)} startIcon={<EditIcon />}>
          Edit Item
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ItemDetails;
