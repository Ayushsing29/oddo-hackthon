const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  avatar: String,
  language: { type: String, default: 'en' },
}, { timestamps: true });

const ActivitySchema = new Schema({
  name: { type: String, required: true },
  description: String,
  category: String,
  cost: { type: Number, default: 0 },
  duration: Number,
  date: String,
  time: String,
  image: String,
});

const StopSchema = new Schema({
  trip_id: { type: Schema.Types.ObjectId, ref: 'Trip', required: true },
  city: { type: String, required: true },
  country: String,
  start_date: String,
  end_date: String,
  order_index: { type: Number, default: 0 },
  activities: [ActivitySchema],
});

const BudgetItemSchema = new Schema({
  trip_id: { type: Schema.Types.ObjectId, ref: 'Trip', required: true },
  category: { type: String, required: true },
  label: { type: String, required: true },
  amount: { type: Number, required: true },
  date: String,
});

const ChecklistItemSchema = new Schema({
  trip_id: { type: Schema.Types.ObjectId, ref: 'Trip', required: true },
  label: { type: String, required: true },
  category: { type: String, default: 'general' },
  is_checked: { type: Boolean, default: false },
});

const NoteSchema = new Schema({
  trip_id: { type: Schema.Types.ObjectId, ref: 'Trip', required: true },
  stop_id: { type: Schema.Types.ObjectId, ref: 'Stop', default: null },
  content: { type: String, required: true },
}, { timestamps: true });

const SavedDestinationSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  city: { type: String, required: true },
  country: String,
});

const TripSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: String,
  start_date: String,
  end_date: String,
  cover_photo: String,
  is_public: { type: Boolean, default: false },
  share_token: { type: String, unique: true },
  total_budget: { type: Number, default: 0 },
}, { timestamps: true });

const HotelBookingSchema = new Schema({
  user_id:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  hotel_name: { type: String, required: true },
  city:       { type: String, required: true },
  type:       String,
  price:      Number,
  lat:        Number,
  lng:        Number,
  checkin:    { type: String, required: true },
  checkout:   { type: String, required: true },
  guests:     { type: Number, default: 1 },
  name:       { type: String, required: true },
  email:      { type: String, required: true },
  phone:      String,
  status:     { type: String, default: 'confirmed' },
}, { timestamps: true });

module.exports = {
  User: mongoose.model('User', UserSchema),
  Trip: mongoose.model('Trip', TripSchema),
  Stop: mongoose.model('Stop', StopSchema),
  BudgetItem: mongoose.model('BudgetItem', BudgetItemSchema),
  ChecklistItem: mongoose.model('ChecklistItem', ChecklistItemSchema),
  Note: mongoose.model('Note', NoteSchema),
  SavedDestination: mongoose.model('SavedDestination', SavedDestinationSchema),
  HotelBooking: mongoose.model('HotelBooking', HotelBookingSchema),
};
