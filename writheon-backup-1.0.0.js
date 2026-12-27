(function (root) {
  'use strict';

  const MAX_PROJECTS = 500;
  const MAX_CHAPTERS_PER_PROJECT = 2000;

  function isRecord(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function validateBackup(input) {
    if (!isRecord(input)) return { valid: false, error: 'Backup must contain a JSON object.' };
    if (!Array.isArray(input.projects)) return { valid: false, error: 'Backup is missing its projects list.' };
    if (input.projects.length > MAX_PROJECTS) return { valid: false, error: 'Backup contains more than ' + MAX_PROJECTS + ' projects.' };

    const ids = new Set();
    for (let i = 0; i < input.projects.length; i++) {
      const project = input.projects[i];
      if (!isRecord(project)) return { valid: false, error: 'Project ' + (i + 1) + ' is not a valid project record.' };
      if (typeof project.id !== 'string' || !project.id.trim()) return { valid: false, error: 'Project ' + (i + 1) + ' has no valid project ID.' };
      if (ids.has(project.id)) return { valid: false, error: 'The backup contains duplicate project IDs.' };
      ids.add(project.id);
      if (!Array.isArray(project.chapters)) return { valid: false, error: 'Project ' + (i + 1) + ' has an invalid chapter list.' };
      if (project.chapters.length > MAX_CHAPTERS_PER_PROJECT) return { valid: false, error: 'Project ' + (i + 1) + ' contains too many chapters.' };
      for (let j = 0; j < project.chapters.length; j++) {
        const chapter = project.chapters[j];
        if (typeof chapter === 'string') continue;
        if (!isRecord(chapter)) return { valid: false, error: 'Project ' + (i + 1) + ', chapter ' + (j + 1) + ' is invalid.' };
        if (chapter.title !== undefined && typeof chapter.title !== 'string') return { valid: false, error: 'A chapter title has an invalid data type.' };
        if (chapter.body !== undefined && typeof chapter.body !== 'string') return { valid: false, error: 'Chapter text has an invalid data type.' };
      }
      if (project.sections !== undefined && !isRecord(project.sections)) return { valid: false, error: 'Project ' + (i + 1) + ' has an invalid sections record.' };
      if (project.sources !== undefined && !Array.isArray(project.sources)) return { valid: false, error: 'Project ' + (i + 1) + ' has an invalid sources list.' };
    }

    if (input.trash !== undefined && !Array.isArray(input.trash)) return { valid: false, error: 'Backup trash data is invalid.' };
    if (input.ai !== undefined && !isRecord(input.ai)) return { valid: false, error: 'Backup AI settings are invalid.' };
    if (input.integrations !== undefined && !isRecord(input.integrations)) return { valid: false, error: 'Backup integration settings are invalid.' };
    return { valid: true, error: '' };
  }

  function prepareBackupImport(input, current) {
    const check = validateBackup(input);
    if (!check.valid) throw new Error(check.error);

    const candidate = JSON.parse(JSON.stringify(input));
    candidate.trash = Array.isArray(candidate.trash) ? candidate.trash : [];
    candidate.ai = isRecord(candidate.ai) ? candidate.ai : {};
    candidate.integrations = {
      ...(isRecord(candidate.integrations) ? candidate.integrations : {}),
      ...(isRecord(current && current.integrations) ? current.integrations : {})
    };

    // Credentials and personal gateway configuration are never imported from a backup.
    candidate.ai.key = typeof current?.ai?.key === 'string' ? current.ai.key : '';
    candidate.ai.model = typeof candidate.ai.model === 'string' && candidate.ai.model.trim()
      ? candidate.ai.model
      : (typeof current?.ai?.model === 'string' && current.ai.model.trim() ? current.ai.model : 'openai/gpt-oss-120b');
    candidate.integrations.gatewayToken = typeof current?.integrations?.gatewayToken === 'string'
      ? current.integrations.gatewayToken : '';
    candidate.integrations.gatewayUrl = typeof current?.integrations?.gatewayUrl === 'string'
      ? current.integrations.gatewayUrl : '';

    candidate.projects = candidate.projects.map((project) => ({
      ...project,
      chapters: project.chapters.map((chapter, index) => typeof chapter === 'string'
        ? { title: 'Chapter ' + (index + 1), body: chapter, status: chapter.trim() ? 'Draft' : 'Planned' }
        : chapter)
    }));

    const projectIds = new Set(candidate.projects.map(project => project.id));
    if (!projectIds.has(candidate.active)) candidate.active = null;
    return candidate;
  }

  root.WritheonBackup = Object.freeze({
    validateBackup,
    prepareBackupImport,
    maxProjects: MAX_PROJECTS,
    maxChaptersPerProject: MAX_CHAPTERS_PER_PROJECT
  });
})(window);
