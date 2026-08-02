import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MuiButton from '@mui/material/Button';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Button } from '../Button/Button';
import { useAuth } from '../../hooks/useAuth';

export function Layout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  function closeMenu() {
    setMenuAnchor(null);
  }

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2, justifyContent: 'space-between', py: 1 }}>
            <Typography
              component={NavLink}
              to="/orders"
              variant="h6"
              color="text.primary"
              sx={{ fontWeight: 800, textDecoration: 'none' }}
            >
              Mini Rastreador de Pedidos
            </Typography>

            {isMobile ? (
              <>
                <MuiButton
                  type="button"
                  color="inherit"
                  variant="outlined"
                  onClick={(event) => setMenuAnchor(event.currentTarget)}
                  aria-controls={menuAnchor ? 'main-menu' : undefined}
                  aria-haspopup="menu"
                  aria-expanded={menuAnchor ? 'true' : undefined}
                >
                  Menu
                </MuiButton>
                <Menu id="main-menu" anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu}>
                  <MenuItem component={NavLink} to="/orders" onClick={closeMenu}>
                    Pedidos
                  </MenuItem>
                  <MenuItem component={NavLink} to="/orders/new" onClick={closeMenu}>
                    Novo pedido
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      closeMenu();
                      handleLogout();
                    }}
                  >
                    Sair
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Box
                component="nav"
                aria-label="Navegacao principal"
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <MuiButton component={NavLink} to="/orders" color="inherit">
                  Pedidos
                </MuiButton>
                <MuiButton component={NavLink} to="/orders/new" color="primary" variant="outlined">
                  Novo pedido
                </MuiButton>
                <Button type="button" variant="ghost" onClick={handleLogout}>
                  Sair
                </Button>
              </Box>
            )}
          </Toolbar>
        </Container>
      </AppBar>
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <Outlet />
      </Container>
    </Box>
  );
}
