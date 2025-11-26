import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
  Skeleton,
} from '@mui/material';
import { ShoppingCart, Visibility } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useState } from 'react';

const ProductCard = ({ product, loading = false }) => {
  const navigate = useNavigate();
  const { addToCart, loading: cartLoading } = useCart();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  if (loading) {
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Skeleton variant="rectangular" height={200} />
        <CardContent sx={{ flexGrow: 1 }}>
          <Skeleton variant="text" height={32} />
          <Skeleton variant="text" height={24} width="60%" />
          <Skeleton variant="text" height={20} width="40%" />
        </CardContent>
        <CardActions>
          <Skeleton variant="rectangular" height={36} width="100%" />
        </CardActions>
      </Card>
    );
  }

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    setAddingToCart(true);
    await addToCart(product.id, 1);
    setAddingToCart(false);
  };

  const handleViewDetails = () => {
    navigate(`/product/${product.id}`);
  };

  const defaultImage = 'https://via.placeholder.com/400x300?text=No+Image';

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4,
        },
      }}
      onClick={handleViewDetails}
    >
      <Box sx={{ position: 'relative' }}>
        {!imageLoaded && (
          <Skeleton
            variant="rectangular"
            height={200}
            sx={{ position: 'absolute', top: 0, left: 0, right: 0 }}
          />
        )}
        <CardMedia
          component="img"
          height="200"
          image={product.imageUrl || defaultImage}
          alt={product.name}
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            e.target.src = defaultImage;
            setImageLoaded(true);
          }}
          sx={{
            objectFit: 'cover',
            opacity: imageLoaded ? 1 : 0,
            transition: 'opacity 0.3s',
          }}
        />
        {product.category && (
          <Chip
            label={product.category}
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              left: 8,
              bgcolor: 'rgba(255,255,255,0.9)',
            }}
          />
        )}
        {!product.inStock && (
          <Chip
            label="Out of Stock"
            color="error"
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
            }}
          />
        )}
      </Box>

      <CardContent sx={{ flexGrow: 1, pb: 1 }}>
        <Typography
          gutterBottom
          variant="h6"
          component="h2"
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            lineHeight: 1.3,
            minHeight: '2.6em',
          }}
        >
          {product.name}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            mb: 1,
            minHeight: '2.5em',
          }}
        >
          {product.description || 'No description available'}
        </Typography>

        <Typography variant="h6" color="primary" fontWeight={600}>
          ${product.price?.toFixed(2)}
        </Typography>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          variant="contained"
          fullWidth
          startIcon={<ShoppingCart />}
          onClick={handleAddToCart}
          disabled={!product.inStock || addingToCart || cartLoading}
        >
          {addingToCart ? 'Adding...' : product.inStock ? 'Add to Cart' : 'Out of Stock'}
        </Button>
      </CardActions>
    </Card>
  );
};

export default ProductCard;
