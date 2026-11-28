const { MEAL_SLOTS, DEFAULT_MEAL_SLOT_HOURS } = require('../constants');

/**
 * Convert "HH:mm" time string into minutes since midnight
 */
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};

/**
 * Get current time string in HH:mm (using local branch time or server time)
 */
const getCurrentTimeString = (date = new Date()) => {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

/**
 * Determine which meal slots are currently active given configured branch hours.
 * If current time is outside all configured meal slots (e.g. after dinner, after lunch, or after breakfast),
 * activeSlots is EMPTY (ALL_DAY is only active when an actual meal slot is active).
 */
const getActiveMealSlots = (branchMealSlots = {}, currentTimeStr = getCurrentTimeString()) => {
  const currentMinutes = timeToMinutes(currentTimeStr);
  const activeSlots = [];

  const slots = [
    { key: MEAL_SLOTS.BREAKFAST, config: branchMealSlots.breakfast || DEFAULT_MEAL_SLOT_HOURS[MEAL_SLOTS.BREAKFAST] },
    { key: MEAL_SLOTS.LUNCH, config: branchMealSlots.lunch || DEFAULT_MEAL_SLOT_HOURS[MEAL_SLOTS.LUNCH] },
    { key: MEAL_SLOTS.SNACKS, config: branchMealSlots.snacks || DEFAULT_MEAL_SLOT_HOURS[MEAL_SLOTS.SNACKS] },
    { key: MEAL_SLOTS.DINNER, config: branchMealSlots.dinner || DEFAULT_MEAL_SLOT_HOURS[MEAL_SLOTS.DINNER] }
  ];

  for (const slot of slots) {
    if (slot.config && slot.config.enabled !== false) {
      const startMin = timeToMinutes(slot.config.start);
      const endMin = timeToMinutes(slot.config.end);

      if (currentMinutes >= startMin && currentMinutes <= endMin) {
        activeSlots.push(slot.key);
      }
    }
  }

  // ALL_DAY is only active if at least one meal slot is actively running
  if (activeSlots.length > 0) {
    activeSlots.push(MEAL_SLOTS.ALL_DAY);
  }

  return activeSlots;
};

/**
 * Determine operating status (open or closed) and meal slot timing details
 */
const getBranchOperatingStatus = (branchMealSlots = {}, currentTimeStr = getCurrentTimeString()) => {
  const currentMinutes = timeToMinutes(currentTimeStr);
  const activeSlots = getActiveMealSlots(branchMealSlots, currentTimeStr);
  const isOpen = activeSlots.length > 0;

  const slots = [
    { key: MEAL_SLOTS.BREAKFAST, name: 'Breakfast', config: branchMealSlots.breakfast || DEFAULT_MEAL_SLOT_HOURS[MEAL_SLOTS.BREAKFAST] },
    { key: MEAL_SLOTS.LUNCH, name: 'Lunch', config: branchMealSlots.lunch || DEFAULT_MEAL_SLOT_HOURS[MEAL_SLOTS.LUNCH] },
    { key: MEAL_SLOTS.SNACKS, name: 'Snacks', config: branchMealSlots.snacks || DEFAULT_MEAL_SLOT_HOURS[MEAL_SLOTS.SNACKS] },
    { key: MEAL_SLOTS.DINNER, name: 'Dinner', config: branchMealSlots.dinner || DEFAULT_MEAL_SLOT_HOURS[MEAL_SLOTS.DINNER] }
  ].filter((s) => s.config && s.config.enabled !== false);

  if (isOpen) {
    const currentSlotObj = slots.find((s) => activeSlots.includes(s.key));
    return {
      isOpen: true,
      activeSlot: currentSlotObj ? currentSlotObj.key : activeSlots[0],
      currentSlotName: currentSlotObj ? currentSlotObj.name : 'Open',
      message: `Premvati is open for ${currentSlotObj ? currentSlotObj.name : 'dining'}.`,
      lastFinishedSlot: null,
      lastFinishedSlotName: null,
      nextSlot: null,
      nextSlotName: null,
      nextSlotTime: null,
      currentTime: currentTimeStr
    };
  }

  // Restaurant is closed: Find last finished meal slot and next opening meal slot
  let nextSlot = null;
  let lastFinishedSlot = null;

  for (const slot of slots) {
    const startMin = timeToMinutes(slot.config.start);
    const endMin = timeToMinutes(slot.config.end);

    if (currentMinutes < startMin && !nextSlot) {
      nextSlot = slot;
    }
    if (currentMinutes > endMin) {
      lastFinishedSlot = slot;
    }
  }

  // If no nextSlot found today, next slot is tomorrow's first slot (usually Breakfast)
  if (!nextSlot && slots.length > 0) {
    nextSlot = slots[0];
  }

  // If no lastFinishedSlot found today (early morning before breakfast), last finished was Dinner
  if (!lastFinishedSlot && slots.length > 0) {
    lastFinishedSlot = slots[slots.length - 1];
  }

  let closedReason = 'Premvati is closed.';
  if (lastFinishedSlot) {
    closedReason = `Premvati is closed. ${lastFinishedSlot.name} time has finished.`;
  }
  if (nextSlot) {
    closedReason += ` Next service (${nextSlot.name}) opens at ${nextSlot.config.start}.`;
  }

  return {
    isOpen: false,
    activeSlot: null,
    currentSlotName: null,
    lastFinishedSlot: lastFinishedSlot ? lastFinishedSlot.key : null,
    lastFinishedSlotName: lastFinishedSlot ? lastFinishedSlot.name : null,
    nextSlot: nextSlot ? nextSlot.key : null,
    nextSlotName: nextSlot ? nextSlot.name : null,
    nextSlotTime: nextSlot ? nextSlot.config.start : null,
    message: closedReason,
    currentTime: currentTimeStr
  };
};

/**
 * Check if a specific menu item is allowed to be ordered right now
 */
const isItemInActiveMealSlot = (itemMealSlots = [], branchMealSlots = {}, currentTimeStr = getCurrentTimeString()) => {
  const activeSlots = getActiveMealSlots(branchMealSlots, currentTimeStr);

  // If no meal slot is currently active, Premvati is closed
  if (activeSlots.length === 0) {
    const status = getBranchOperatingStatus(branchMealSlots, currentTimeStr);
    return {
      isAvailable: false,
      reason: status.message || 'Premvati is closed. Current time is outside operating meal slot hours.'
    };
  }

  // If item has ALL_DAY or empty list, it is available when Premvati is open
  if (!itemMealSlots || itemMealSlots.length === 0 || itemMealSlots.includes(MEAL_SLOTS.ALL_DAY)) {
    return { isAvailable: true };
  }

  const matches = itemMealSlots.some((slot) => activeSlots.includes(slot));

  if (!matches) {
    return {
      isAvailable: false,
      reason: `Dish is only available during: ${itemMealSlots.join(', ')}. Current time (${currentTimeStr}) is outside these ordering windows.`
    };
  }

  return { isAvailable: true };
};

module.exports = {
  timeToMinutes,
  getCurrentTimeString,
  getActiveMealSlots,
  getBranchOperatingStatus,
  isItemInActiveMealSlot
};

