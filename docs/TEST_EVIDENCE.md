# Test Evidence Checklist

## Evidence 01 - Desktop Interface

Show:
- HEARTSYNC title
- Current profile
- Compatibility Score
- Swipe controls
- Swipe History

## Evidence 02 - Mobile Responsive

Show the website at a viewport width of 375px.

Verify:
- No horizontal overflow
- Profile and buttons remain visible
- History layout is usable

## Evidence 03 - Swipe and Undo

Demonstrate:
- Swipe action
- Derived score
- History changes
- Undo restores the last card

## Evidence 04 - MongoDB Profiles

MongoDB Compass:
- Database: lab4_swipe
- Collection: profiles
- Six seeded profiles

## Evidence 05 - MongoDB Swipe Persistence

MongoDB Compass:
- Collection: swipes
- Persisted profileId and type
- Confirm the record using GET /api/swipes

## Evidence 06 - Automated Testing

Terminal evidence:
- npm.cmd run lint
- npm.cmd run test
- npm.cmd run build
- Final Git status

## Final Verification

- Keyboard controls
- Pointer controls
- LIFO Undo
- Derived Score
- Reload persistence
- API error handling
- Responsive layout
- Accessibility
- MongoDB persistence
- Clean Git working tree

Capture only results actually verified.