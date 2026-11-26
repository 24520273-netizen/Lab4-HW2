import { useSwipePointer } from "../hooks/useSwipePointer";
export default function ProfileCard({ profile, onSwipe }) {
  const pointerHandlers = useSwipePointer({
    profileId: profile?.id ?? null,
    onSwipe
  });
  if (!profile) {
    return (
      <section className="profile-card empty-card">
        <h2>No more profiles</h2>
        <p>You've reached the end of the deck.</p>
        <p>Undo your last swipe to revisit a profile.</p>
      </section>
    );
  }

  return (
    <article {...pointerHandlers} className="profile-card swipeable" tabIndex={0} aria-describedby="keyboard-hint" aria-label={`${profile.name}'s profile`}>
      <div className="profile-avatar" style={{ backgroundColor: profile.color }}>
        <span aria-hidden="true">{profile.avatar}</span>
      </div>

      <div className="profile-content">
        <span className="profile-label">DISCOVER SOMEONE NEW</span>
        <h2>{profile.name}, {profile.age}</h2>
        <p>{profile.bio}</p>

        <ul className="interests" aria-label="Interests">
          {profile.interests.map((interest) => (
            <li key={interest}>{interest}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}