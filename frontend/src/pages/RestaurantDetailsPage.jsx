import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, Clock, MapPin, Phone } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import FoodCard from '../components/FoodCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function RestaurantDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadDetails = async () => {
    try {
      const res = await api.get(`/restaurants/${id}`);
      setRestaurant(res.data.data);
    } catch {
      setRestaurant(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        restaurantId: Number(id),
        rating: Number(rating),
        comment
      });
      showToast('Thank you for your review!', 'success');
      setComment('');
      loadDetails();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <CardSkeleton count={4} />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-600">
        Restaurant not found.
      </div>
    );
  }

  return (
    <div>
      {/* Banner */}
      <div className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2 space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-600 text-xs font-bold">
              {restaurant.cuisineType}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold">{restaurant.name}</h1>
            <p className="text-slate-300 text-sm max-w-2xl">{restaurant.description}</p>
            <div className="flex flex-wrap gap-5 pt-2 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <strong className="text-white">{Number(restaurant.rating).toFixed(1)}</strong> Rating
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-brand-400" />
                {restaurant.deliveryTimeMins} mins delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-400" />
                {restaurant.address}, {restaurant.city}
              </span>
              {restaurant.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-brand-400" />
                  {restaurant.phone}
                </span>
              )}
              <span>Min order: {formatCurrency(restaurant.minOrderAmount)}</span>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden h-48 shadow-lg">
            <img
              src={
                restaurant.imageUrl ||
                'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
              }
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Menu</h2>
        {restaurant.menu?.length === 0 ? (
          <p className="text-slate-500">No menu items available yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {restaurant.menu.map((food) => (
              <FoodCard
                key={food.id}
                food={{ ...food, restaurantName: restaurant.name }}
              />
            ))}
          </div>
        )}

        {/* Reviews */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-4">Customer Reviews</h2>
            {restaurant.reviews?.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                No reviews yet. Be the first to review {restaurant.name}!
              </div>
            ) : (
              <div className="space-y-4">
                {restaurant.reviews.map((rv) => (
                  <div key={rv.id} className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-slate-900 text-sm">{rv.customerName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {rv.rating}/5
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{rv.comment}</p>
                    <p className="text-xs text-slate-400 mt-2">{formatDateTime(rv.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Write a Review</h3>
            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Comment
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm transition"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <p className="text-sm text-slate-500">Please sign in to leave a review.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
