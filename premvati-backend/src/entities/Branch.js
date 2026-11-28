const mongoose = require('mongoose');

const mealSlotConfigSchema = new mongoose.Schema(
  {
    start: { type: String, required: true },
    end: { type: String, required: true },
    enabled: { type: Boolean, default: true }
  },
  { _id: false }
);

const branchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    address: {
      type: String,
      required: true,
      trim: true
    },
    contactNumber: {
      type: String,
      required: true,
      trim: true
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        default: [72.5714, 23.0225] // Default Ahmedabad coords
      }
    },
    // Fasting ("Farali") Switch: Daily branch toggle.
    // When ACTIVE: Display ONLY Farali items.
    // When INACTIVE: Display regular items; Farali items strictly hidden.
    isFastingFaraliActive: {
      type: Boolean,
      default: false,
      index: true
    },
    mealSlots: {
      breakfast: {
        type: mealSlotConfigSchema,
        default: { start: '07:00', end: '11:00', enabled: true }
      },
      lunch: {
        type: mealSlotConfigSchema,
        default: { start: '11:30', end: '15:30', enabled: true }
      },
      snacks: {
        type: mealSlotConfigSchema,
        default: { start: '16:00', end: '18:30', enabled: true }
      },
      dinner: {
        type: mealSlotConfigSchema,
        default: { start: '19:00', end: '22:30', enabled: true }
      }
    },
    activeVisitorsCount: {
      type: Number,
      default: 0
    },
    totalTables: {
      type: Number,
      default: 20
    },
    // Branch Infrastructure: small infrastructure can disable floors/tables; big can have multiple floors
    hasFloors: {
      type: Boolean,
      default: true
    },
    floorCount: {
      type: Number,
      default: 1
    },
    floors: {
      type: [
        {
          name: { type: String, default: '1st Floor' },
          floorNumber: { type: Number, default: 1 },
          tableCount: { type: Number, default: 10 },
          defaultCapacity: { type: Number, default: 4 },
          tableStart: { type: Number, default: 1 },
          tableEnd: { type: Number, default: 10 },
          tables: [
            {
              tableNumber: { type: String, required: true },
              capacity: { type: Number, default: 4, min: 1 }
            }
          ]
        }
      ],
      default: [
        {
          name: '1st Floor',
          floorNumber: 1,
          tableCount: 10,
          defaultCapacity: 4,
          tableStart: 1,
          tableEnd: 10,
          tables: []
        }
      ]
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Geospatial index for auto-detecting closest Premvati branch via GPS
branchSchema.index({ location: '2dsphere' });
branchSchema.index({ city: 1, isActive: 1 });

module.exports = mongoose.model('Branch', branchSchema);
