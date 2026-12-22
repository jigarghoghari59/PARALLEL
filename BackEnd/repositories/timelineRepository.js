// BackEnd/repositories/timelineRepository.js

export async function createTimelineEvent(supabase, eventData) {
  const { data, error } = await supabase
    .from("timeline_events")
    .insert(eventData)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function createTimelineEvents(supabase, eventsData) {
  const { data, error } = await supabase
    .from("timeline_events")
    .insert(eventsData)
    .select();

  if (error) {
    throw error;
  }

  return data;
}

export async function getEventsByReality(supabase, realityId) {
  const { data, error } = await supabase
    .from("timeline_events")
    .select("*")
    .eq("reality_id", realityId)
    .order("sort_order", { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}

export async function getEventById(supabase, eventId) {
  const { data, error } = await supabase
    .from("timeline_events")
    .select("*")
    .eq("id", eventId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteEventsByReality(supabase, realityId) {
  const { error } = await supabase
    .from("timeline_events")
    .delete()
    .eq("reality_id", realityId);

  if (error) {
    throw error;
  }
}
