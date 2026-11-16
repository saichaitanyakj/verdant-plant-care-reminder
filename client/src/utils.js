export const fallbackPhotos = {
  'Indoor Plants': 'photo-1501004318641-b39e6451bec6',
  'Outdoor Plants': 'photo-1497250681960-ef046c08a56e',
  Succulents: 'photo-1459411552884-841db9b3cc2a',
  'Flowering Plants': 'photo-1490750967868-88aa4486c946',
  Herbs: 'photo-1466692476868-aef1dfb1e735',
  Vegetables: 'photo-1597362925123-77861d3fbac7',
  Trees: 'photo-1518531933037-91b2f5f229cc',
  Other: 'photo-1483794344563-d27a8d18014e',
};
export const plantPhoto = (plant) => plant?.image || `https://images.unsplash.com/${fallbackPhotos[plant?.category] || fallbackPhotos.Other}?auto=format&fit=crop&w=720&q=82`;
export const formatDate = (value, options = { month: 'short', day: 'numeric' }) => value ? new Intl.DateTimeFormat('en', options).format(new Date(value)) : 'Not set';
export const formatTime = (value) => value ? new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(value)) : '';
export const getError = (error) => error.response?.data?.message || 'Something went wrong. Please try again.';
export const localDateTime = (value) => {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
