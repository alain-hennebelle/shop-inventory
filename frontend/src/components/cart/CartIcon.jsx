import { IconButton, Badge } from '@mui/material';
import { ShoppingCart } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const CartIcon = ({ color = 'inherit' }) => {
  const { itemCount } = useCart();

  return (
    <IconButton color={color} component={Link} to="/cart">
      <Badge badgeContent={itemCount} color="primary" max={99}>
        <ShoppingCart />
      </Badge>
    </IconButton>
  );
};

export default CartIcon;
