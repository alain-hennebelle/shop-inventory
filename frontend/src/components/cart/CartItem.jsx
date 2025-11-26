import {
  Box,
  Typography,
  IconButton,
  TextField,
  Paper,
  Skeleton,
} from '@mui/material';
import { Add, Remove, Delete } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useState } from 'react';

const CartItem = ({ item, onUpdateQuantity, onRemove, loading = false }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const defaultImage = 'https://via.placeholder.com/100x100?text=No+Image';

  const handleQuantityChange = (delta) => {
    const newQuantity = item.quantity + delta;
    if (newQuantity >= 1 && newQuantity <= item.availableStock) {
      onUpdateQuantity(item.id, newQuantity);
    }
  };

  if (loading) {
    return (
      <Paper sx={{ p: 2, display: 'flex', gap: 2 }}>
        <Skeleton variant="rectangular" width={100} height={100} />
        <Box sx={{ flexGrow: 1 }}>
          <Skeleton variant="text" height={30} />
          <Skeleton variant="text" height={20} width="60%" />
        </Box>
      </Paper>
    );
  }

  return (
    <Paper
      sx={{
        p: 2,
        display: 'flex',
        gap: 2,
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' },
      }}
    >
      {/* Product Image */}
      <Box
        component={Link}
        to={`/product/${item.productId}`}
        sx={{
          width: { xs: '100%', sm: 100 },
          height: { xs: 150, sm: 100 },
          flexShrink: 0,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 1,
        }}
      >
        {!imageLoaded && (
          <Skeleton
            variant="rectangular"
            width="100%"
            height="100%"
            sx={{ position: 'absolute' }}
          />
        )}
        <Box
          component="img"
          src={item.productImageUrl || defaultImage}
          alt={item.productName}
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            e.target.src = defaultImage;
            setImageLoaded(true);
          }}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: imageLoaded ? 'block' : 'none',
          }}
        />
      </Box>

      {/* Product Info */}
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          variant="subtitle1"
          component={Link}
          to={`/product/${item.productId}`}
          sx={{
            textDecoration: 'none',
            color: 'text.primary',
            fontWeight: 600,
            '&:hover': { color: 'primary.main' },
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.productName}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          SKU: {item.productSku}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          ${item.price?.toFixed(2)} each
        </Typography>
      </Box>

      {/* Quantity Controls */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          justifyContent: { xs: 'space-between', sm: 'flex-start' },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            size="small"
            onClick={() => handleQuantityChange(-1)}
            disabled={item.quantity <= 1}
          >
            <Remove fontSize="small" />
          </IconButton>
          <TextField
            value={item.quantity}
            size="small"
            inputProps={{
              readOnly: true,
              style: { textAlign: 'center', width: 40, padding: '4px' },
            }}
          />
          <IconButton
            size="small"
            onClick={() => handleQuantityChange(1)}
            disabled={item.quantity >= item.availableStock}
          >
            <Add fontSize="small" />
          </IconButton>
        </Box>

        {/* Line Total */}
        <Typography
          variant="subtitle1"
          fontWeight={600}
          sx={{ minWidth: 80, textAlign: 'right' }}
        >
          ${item.lineTotal?.toFixed(2)}
        </Typography>

        {/* Remove Button */}
        <IconButton
          color="error"
          onClick={() => onRemove(item.id)}
          size="small"
        >
          <Delete />
        </IconButton>
      </Box>
    </Paper>
  );
};

export default CartItem;
