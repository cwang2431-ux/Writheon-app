(function (root) {
  'use strict';

  function isRecord(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function loadDatabase(raw, createDefault, readError) {
    const fallback = () => typeof createDefault === 'function' ? createDefault() : { projects: [], active: null, trash: [] };
    if (readError) {
      return { status: 'unavailable', database: fallback(), recoveryRaw: null, error: String(readError.message || readError) };
    }
    if (raw === null || raw === undefined || raw === '') {
      return { status: 'empty', database: fallback(), recoveryRaw: null, error: '' };
    }

    try {
      const parsed = JSON.parse(raw);
      if (parsed === null) return { status: 'empty', database: fallback(), recoveryRaw: null, error: '' };
      if (!isRecord(parsed) || !Array.isArray(parsed.projects)) throw new Error('Saved project database is not a valid project collection.');

      const ids = new Set();
      parsed.projects = parsed.projects.map((project, projectIndex) => {
        if (!isRecord(project) || !['string', 'number'].includes(typeof project.id) || !String(project.id).trim()) {
          throw new Error('Saved project ' + (projectIndex + 1) + ' has no valid string or numeric project ID.');
        }
        project.id = String(project.id);
        if (ids.has(project.id)) throw new Error('Saved project database contains duplicate project IDs.');
        ids.add(project.id);
        if (project.chapters === undefined) project.chapters = [];
        if (!Array.isArray(project.chapters)) throw new Error('Saved project ' + (projectIndex + 1) + ' has an invalid chapter list.');
        project.chapters = project.chapters.map((chapter, chapterIndex) => {
          if (typeof chapter === 'string') {
            return { title: 'Chapter ' + (chapterIndex + 1), body: chapter, status: chapter.trim() ? 'Draft' : 'Planned' };
          }
          if (!isRecord(chapter)) throw new Error('Saved project ' + (projectIndex + 1) + ', chapter ' + (chapterIndex + 1) + ' is invalid.');
          if (typeof chapter.title !== 'string') chapter.title = 'Chapter ' + (chapterIndex + 1);
          if (typeof chapter.body !== 'string') chapter.body = chapter.body == null ? '' : String(chapter.body);
          return chapter;
        });
        return project;
      });

      if (parsed.trash !== undefined && !Array.isArray(parsed.trash)) throw new Error('Saved project trash data is invalid.');
      if (!Array.isArray(parsed.trash)) parsed.trash = [];
      if (!isRecord(parsed.ai)) parsed.ai = { key: '', model: 'openai/gpt-oss-120b' };
      if (!isRecord(parsed.integrations)) parsed.integrations = {};
      if (parsed.active !== null && parsed.active !== undefined) {
        const activeId = String(parsed.active);
        parsed.active = ids.has(activeId) ? activeId : null;
      }
      return { status: 'loaded', database: parsed, recoveryRaw: null, error: '' };
    } catch (error) {
      return { status: 'corrupt', database: fallback(), recoveryRaw: String(raw), error: String(error.message || error) };
    }
  }

  root.WritheonStorage = Object.freeze({ loadDatabase });
})(window);
