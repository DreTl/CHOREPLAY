import { useOutletContext } from 'react-router-dom';

/** Read the global navbar search query from DashboardLayout outlet context. */
export const useGlobalSearch = () => {
  const ctx = useOutletContext() || {};
  return (ctx.searchQuery || '').trim().toLowerCase();
};

/** Return true when query is empty or any field contains the query (case-insensitive). */
export const matchesSearch = (query, ...fields) => {
  if (!query) return true;
  return fields.some((field) => String(field ?? '').toLowerCase().includes(query));
};
