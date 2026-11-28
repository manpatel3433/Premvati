const {
  timeToMinutes,
  getCurrentTimeString,
  getActiveMealSlots,
  getBranchOperatingStatus,
  isItemInActiveMealSlot
} = require('../premvati-backend/src/utils/mealslot.util');
const { MEAL_SLOTS } = require('../premvati-backend/src/constants');

function assert(condition, message) {
  if (!condition) {
    console.error('❌ Assertion failed:', message);
    throw new Error(message);
  }
  console.log('✅ ' + message);
}

console.log('====================================================');
console.log('🕰️ TESTING MEAL SLOT FINISH & PREMVATI CLOSED LOGIC');
console.log('====================================================');

const branchMealSlots = {
  breakfast: { start: '07:00', end: '11:00', enabled: true },
  lunch: { start: '11:30', end: '15:30', enabled: true },
  snacks: { start: '16:00', end: '18:30', enabled: true },
  dinner: { start: '19:00', end: '22:30', enabled: true }
};

// 1. Breakfast is active at 09:30
const activeBf = getActiveMealSlots(branchMealSlots, '09:30');
assert(activeBf.includes(MEAL_SLOTS.BREAKFAST), '09:30 has BREAKFAST active');
assert(activeBf.includes(MEAL_SLOTS.ALL_DAY), '09:30 has ALL_DAY active');
const statusBf = getBranchOperatingStatus(branchMealSlots, '09:30');
assert(statusBf.isOpen === true, '09:30: Premvati is OPEN for Breakfast');

// 2. Breakfast FINISH at 11:15 (Between breakfast 11:00 and lunch 11:30)
const activeBfFinish = getActiveMealSlots(branchMealSlots, '11:15');
assert(activeBfFinish.length === 0, '11:15: activeMealSlots is EMPTY when breakfast finished');
const statusBfFinish = getBranchOperatingStatus(branchMealSlots, '11:15');
assert(statusBfFinish.isOpen === false, '11:15: Premvati is CLOSED after breakfast finishes');
assert(statusBfFinish.lastFinishedSlot === 'BREAKFAST', '11:15: lastFinishedSlot is BREAKFAST');
assert(statusBfFinish.nextSlot === 'LUNCH', '11:15: nextSlot is LUNCH (11:30)');
assert(statusBfFinish.message.includes('Breakfast time has finished'), '11:15: message mentions Breakfast time has finished');

// 3. Lunch is active at 13:00
const activeLunch = getActiveMealSlots(branchMealSlots, '13:00');
assert(activeLunch.includes(MEAL_SLOTS.LUNCH), '13:00 has LUNCH active');
const statusLunch = getBranchOperatingStatus(branchMealSlots, '13:00');
assert(statusLunch.isOpen === true, '13:00: Premvati is OPEN for Lunch');

// 4. Lunch FINISH at 15:45 (Between lunch 15:30 and snacks 16:00)
const activeLunchFinish = getActiveMealSlots(branchMealSlots, '15:45');
assert(activeLunchFinish.length === 0, '15:45: activeMealSlots is EMPTY when lunch finished');
const statusLunchFinish = getBranchOperatingStatus(branchMealSlots, '15:45');
assert(statusLunchFinish.isOpen === false, '15:45: Premvati is CLOSED after lunch finishes');
assert(statusLunchFinish.lastFinishedSlot === 'LUNCH', '15:45: lastFinishedSlot is LUNCH');
assert(statusLunchFinish.nextSlot === 'SNACKS', '15:45: nextSlot is SNACKS (16:00)');
assert(statusLunchFinish.message.includes('Lunch time has finished'), '15:45: message mentions Lunch time has finished');

// 5. Snacks FINISH at 18:45 (Between snacks 18:30 and dinner 19:00)
const activeSnacksFinish = getActiveMealSlots(branchMealSlots, '18:45');
assert(activeSnacksFinish.length === 0, '18:45: activeMealSlots is EMPTY when snacks finished');
const statusSnacksFinish = getBranchOperatingStatus(branchMealSlots, '18:45');
assert(statusSnacksFinish.isOpen === false, '18:45: Premvati is CLOSED after snacks finishes');
assert(statusSnacksFinish.lastFinishedSlot === 'SNACKS', '18:45: lastFinishedSlot is SNACKS');
assert(statusSnacksFinish.nextSlot === 'DINNER', '18:45: nextSlot is DINNER (19:00)');

// 6. Dinner is active at 21:00
const activeDinner = getActiveMealSlots(branchMealSlots, '21:00');
assert(activeDinner.includes(MEAL_SLOTS.DINNER), '21:00 has DINNER active');
const statusDinner = getBranchOperatingStatus(branchMealSlots, '21:00');
assert(statusDinner.isOpen === true, '21:00: Premvati is OPEN for Dinner');

// 7. Dinner FINISH at 23:00 (Night cutoff after 22:30 until 07:00 next day)
const activeDinnerFinish = getActiveMealSlots(branchMealSlots, '23:00');
assert(activeDinnerFinish.length === 0, '23:00: activeMealSlots is EMPTY when dinner finished');
const statusDinnerFinish = getBranchOperatingStatus(branchMealSlots, '23:00');
assert(statusDinnerFinish.isOpen === false, '23:00: Premvati is CLOSED after dinner finishes');
assert(statusDinnerFinish.lastFinishedSlot === 'DINNER', '23:00: lastFinishedSlot is DINNER');
assert(statusDinnerFinish.nextSlot === 'BREAKFAST', '23:00: nextSlot is BREAKFAST tomorrow (07:00)');
assert(statusDinnerFinish.message.includes('Dinner time has finished'), '23:00: message mentions Dinner time has finished');

// 8. Test item availability check during closed hours
const itemAllDay = ['ALL_DAY'];
const itemLunch = ['LUNCH'];
const slotCheckWhenClosed = isItemInActiveMealSlot(itemAllDay, branchMealSlots, '23:00');
assert(slotCheckWhenClosed.isAvailable === false, '23:00: ALL_DAY dish is UNAVAILABLE when Premvati is closed');
assert(slotCheckWhenClosed.reason.includes('closed'), '23:00: reason explains Premvati is closed');

const slotCheckWhenLunchClosed = isItemInActiveMealSlot(itemLunch, branchMealSlots, '15:45');
assert(slotCheckWhenLunchClosed.isAvailable === false, '15:45: LUNCH dish is UNAVAILABLE when lunch finishes');

const slotCheckWhenBfClosed = isItemInActiveMealSlot(['BREAKFAST'], branchMealSlots, '11:15');
assert(slotCheckWhenBfClosed.isAvailable === false, '11:15: BREAKFAST dish is UNAVAILABLE when breakfast finishes');

console.log('====================================================');
console.log('🎉 ALL MEAL SLOT & PREMVATI CLOSED TESTS PASSED! ✅');
console.log('====================================================');
