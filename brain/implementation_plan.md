# Implementation Plan - Feature Completion & Expansion

This plan covers the implementation of missing static pages (About, Privacy, Contact), the Party Details page, a comprehensive comment system expansion (Politicians/Parties support, reactions, replies), and UX improvements (Sorting/Filtering).

## Proposed Changes

### Backend

#### [MODIFY] [models/news.py](file:///home/szabi/Asztal/AgentProjects/politikai_platform/backend/app/models/news.py)
- Update `TargetType` enum: Add `POLITICIAN`, `PARTY`.
- Update `Comment` model:
    - Add `parent_id = Column(UUID(as_uuid=True), ForeignKey("comments.id", ondelete="CASCADE"), nullable=True)`
    - Add `likes_count = Column(Integer, default=0)`
    - Add `replies = relationship("Comment", backref=backref("parent", remote_side=[id]), cascade="all, delete-orphan")` (using `backref` or explicit relationship).

#### [NEW] [models/comment_reaction.py](file:///home/szabi/Asztal/AgentProjects/politikai_platform/backend/app/models/comment_reaction.py)
- Define `CommentReaction` model: `id`, `comment_id`, `user_id`, `reaction` (LIKE/DISLIKE).
- Add unique constraint on `(comment_id, user_id)`.

#### [MODIFY] [schemas/comment.py](file:///home/szabi/Asztal/AgentProjects/politikai_platform/backend/app/schemas/comment.py)
- Update `TargetType` schema.
- Update `CommentCreate`: Add `parent_id: Optional[UUID]`.
- Update `CommentResponse`: Add `parent_id`, `likes_count`, and user reaction state.

#### [MODIFY] [crud/crud_comment.py](file:///home/szabi/Asztal/AgentProjects/politikai_platform/backend/app/crud/crud_comment.py)
- Update `create_comment` to handle `parent_id`.
- Add `react_to_comment(db, comment_id, user_id, reaction)`.
- Update `get_comments_by_target` to optionally include replies or filter by parent.

#### [MODIFY] [api/v1/routes/comments.py](file:///home/szabi/Asztal/AgentProjects/politikai_platform/backend/app/api/v1/routes/comments.py)
- Add `POST /{id}/react` and `DELETE /{id}/react`.
- Add `GET /{id}/replies`.

---

### Frontend

#### [NEW] [Static Pages](file:///home/szabi/Asztal/AgentProjects/politikai_platform/frontend/src/app/features/static/)
- Create `AboutComponent`, `PrivacyComponent`, `ContactComponent`.
- These will be simple standalone components with rich Tailwind styling.

#### [NEW] [Party Details](file:///home/szabi/Asztal/AgentProjects/politikai_platform/frontend/src/app/features/parties/party-details/)
- Create `PartyDetailsComponent`.
- Display party header, description, and list of affiliated politicians.
- Integrate `CommentSectionComponent`.

#### [NEW] [Comment Components](file:///home/szabi/Asztal/AgentProjects/politikai_platform/frontend/src/app/shared/components/comments/)
- Create `CommentSectionComponent`: Handles fetching and posting comments for a given target.
- Create `CommentItemComponent`: Displays a single comment, its metadata, reactions, and allows replying.

#### [MODIFY] [List Pages]
- Update `PoliticiansListComponent` and `PartiesListComponent` to include working Sort and Filter controls.
- Update services to handle params: `sort`, `filter`, `party`, etc.

#### [MODIFY] [app.routes.ts](file:///home/szabi/Asztal/AgentProjects/politikai_platform/frontend/src/app/app.routes.ts)
- Add routes for `/about`, `/privacy`, `/contact`.
- Add route for `/parties/:slug`.

#### [MODIFY] [i18n](file:///home/szabi/Asztal/AgentProjects/politikai_platform/frontend/src/assets/i18n/)
- Add translations for new pages and comment actions.

## Verification Plan

### Automated Tests
- **Backend**: Run `pytest` on a new test file `backend/tests/test_comments.py` (after creating it) to verify reactions and threading.
- **Frontend**: Run `ng test` if existing tests exist, otherwise manual verification.

### Manual Verification
1. Navigate to `/about`, `/privacy`, `/contact` via footer links.
2. Open a Party details page, verify member list and comments.
3. Post a comment on a Politician page.
4. Reply to a comment and verify nesting.
5. Like a comment and verify the counter updates.
6. Use Sort/Filter on Politicians list and verify results change.
