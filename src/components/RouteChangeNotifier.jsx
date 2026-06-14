import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { getRouteNotification } from '../utils/routeMessages';

// Watches the router location and fires a contextual toast on every
// navigation / redirection (skipping the very first mount).
const RouteChangeNotifier = () => {
  const location = useLocation();
  const { addToast } = useToast();
  const previousPath = useRef(null);

  useEffect(() => {
    const path = location.pathname;
    if (previousPath.current === null) {
      previousPath.current = path;
      return;
    }
    if (previousPath.current === path) return;

    previousPath.current = path;
    const { title, message, type } = getRouteNotification(path);
    addToast({ title, message, type });
  }, [location.pathname, addToast]);

  return null;
};

export default RouteChangeNotifier;
