import { Types } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

type RequestBody = Record<string, unknown>;

function isRequestBody(input: unknown): input is RequestBody {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && /^[\da-f]{24}$/i.test(value);
}

function httpError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRequestBody(input)) throw httpError('Activity details are required', 400);

  const { userId, teamId, type, minutes } = input;
  if (
    !isObjectId(userId) ||
    !isObjectId(teamId) ||
    typeof type !== 'string' ||
    !type.trim() ||
    typeof minutes !== 'number' ||
    !Number.isFinite(minutes) ||
    minutes <= 0
  ) {
    throw httpError('A valid userId, teamId, type, and positive minutes value are required', 400);
  }

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) throw httpError('The specified user or team does not exist', 404);

  return Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRequestBody(input)) throw httpError('Team details are required', 400);

  const { name, mascot } = input;
  const members = input.members === undefined ? [] : input.members;
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof mascot !== 'string' ||
    !mascot.trim() ||
    !Array.isArray(members) ||
    !members.every(isObjectId)
  ) {
    throw httpError('A team name, mascot, and valid member IDs are required', 400);
  }

  const memberIds = [...new Set(members)];
  if (memberIds.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: memberIds } });
    if (existingMembers !== memberIds.length) throw httpError('One or more team members do not exist', 404);
  }

  return Team.create({ name, mascot, members: memberIds });
}

export async function getLeaderboard() {
  const [teams, pointTotals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(pointTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));

  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

function focusForActivity(type: string) {
  const normalizedType = type.trim().toLowerCase();
  if (['run', 'running', 'cycle', 'cycling', 'walk', 'walking'].includes(normalizedType)) return 'endurance';
  if (['strength', 'weights', 'weightlifting'].includes(normalizedType)) return 'strength';
  if (['yoga', 'stretch', 'stretching', 'mobility'].includes(normalizedType)) return 'mobility';
  return normalizedType;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) throw httpError('User not found', 404);

  const [recentActivity, workouts] = await Promise.all([
    Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean(),
    Workout.find().lean(),
  ]);
  const goalFocus = user.fitnessGoal.trim().toLowerCase();
  const activityFocus = recentActivity ? focusForActivity(recentActivity.type) : undefined;
  const availableFocuses = new Set(workouts.map((workout) => workout.focus.trim().toLowerCase()));
  const preferredFocus =
    [goalFocus, activityFocus].find((focus) => focus && availableFocuses.has(focus)) ??
    goalFocus ??
    activityFocus;

  return workouts
    .map((workout) => ({ workout, focus: workout.focus.trim().toLowerCase() }))
    .sort(
      (left, right) =>
        Number(right.focus === preferredFocus) - Number(left.focus === preferredFocus) ||
        (left.workout.title ?? '').localeCompare(right.workout.title ?? ''),
    )
    .map(({ workout, focus }) => {
      let reason = 'Suggested to support your fitness routine.';
      if (focus === goalFocus && recentActivity) {
        reason = `Supports your ${user.fitnessGoal} goal and recent ${recentActivity.type} activity.`;
      } else if (focus === goalFocus) {
        reason = `Supports your ${user.fitnessGoal} fitness goal.`;
      } else if (focus === activityFocus && recentActivity) {
        reason = `Recommended based on your recent ${recentActivity.type} activity.`;
      }
      return { ...workout, reason };
    });
}
