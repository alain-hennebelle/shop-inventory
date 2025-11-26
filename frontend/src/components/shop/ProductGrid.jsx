import { Grid, Box, Typography, Pagination } from '@mui/material';
import ProductCard from './ProductCard';

const ProductGrid = ({
  products = [],
  loading = false,
  page = 0,
  totalPages = 1,
  onPageChange,
  emptyMessage = 'No products found',
}) => {
  const handlePageChange = (event, value) => {
    if (onPageChange) {
      onPageChange(value - 1); // Convert to 0-indexed
    }
  };

  if (loading) {
    return (
      <Grid container spacing={3}>
        {[...Array(8)].map((_, index) => (
          <Grid item key={index} xs={12} sm={6} md={4} lg={3}>
            <ProductCard loading />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (!products || products.length === 0) {
    return (
      <Box
        sx={{
          py: 8,
          textAlign: 'center',
        }}
      >
        <Typography variant="h6" color="text.secondary">
          {emptyMessage}
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Grid container spacing={3}>
        {products.map((product) => (
          <Grid item key={product.id} xs={12} sm={6} md={4} lg={3}>
            <ProductCard product={product} />
          </Grid>
        ))}
      </Grid>

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page + 1}
            onChange={handlePageChange}
            color="primary"
            size="large"
          />
        </Box>
      )}
    </Box>
  );
};

export default ProductGrid;
