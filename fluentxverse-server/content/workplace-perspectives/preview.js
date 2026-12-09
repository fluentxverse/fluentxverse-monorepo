(() => {
  const root = document.getElementById('fx-discussion-sample');
  const { course, lessons, portraits } = JSON.parse(document.getElementById('wp-course-data').textContent);
  const levelSelect = root.querySelector('[aria-label="Level"]');
  const lessonSelect = root.querySelector('[aria-label="Lesson"]');
  const appearance = root.querySelector('[aria-label="Appearance"]');
  const viewButtons = root.querySelectorAll('[data-view-choice]');
  const state = { lessonId: lessons[0].id, view: 'tutor', appearance: 'light' };
  const escape = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
  const p = text => '<p>' + escape(text) + '</p>';

  function sectionBody(id, lesson) {
    if (id === 'goal') {
      return '<p><strong>' + escape(lesson.goal) + '</strong></p>' +
        '<p class="fx-support"><strong>Warm-up.</strong> ' + escape(lesson.warmup) + '</p>';
    }
    if (id === 'vocabulary') {
      return p('Listen and repeat. Capitals in the pronunciation guides show stressed syllables.') +
        '<dl class="fx-vocab">' + lesson.vocabulary.map(item =>
          '<div class="fx-word"><dt>' + escape(item.term) +
          '<span class="fx-pronunciation">' + escape(item.pronunciation) + '</span></dt><dd>' +
          escape(item.meaning) + '<span class="fx-example">' + escape(item.example) + '</span></dd></div>'
        ).join('') + '</dl>';
    }
    if (id === 'phrase') {
      return p(lesson.phrase.purpose) + '<blockquote class="fx-phrase"><strong>' +
        escape(lesson.phrase.pattern) + '</strong>' + escape(lesson.phrase.example) +
        '</blockquote><p><strong>Try it.</strong> ' + escape(lesson.phrase.practice) + '</p>';
    }
    if (id === 'reading') {
      return p('Read each paragraph aloud. Answer the question below it.') +
        '<div class="fx-reading">' + p(lesson.reading.intro) +
        '<p class="fx-question">' + escape(lesson.reading.question) + '</p>' +
        lesson.reading.viewpoints.map(view => {
          const image = view.portrait && portraits[view.portrait]
            ? '<figure><img class="fx-scene" src="' + portraits[view.portrait] +
              '" alt="' + escape(view.name) + '" width="88" height="88"></figure>'
            : '';
          return image + '<h3>' + escape(view.name + ', ' + view.role) + '</h3>' +
            p(view.text) + '<p class="fx-question">' + escape(view.question) + '</p>';
        }).join('') + '</div>';
    }
    if (id === 'discussion') {
      return p('Share your opinion. Support your answers with reasons and examples.') +
        '<ol class="fx-prompts">' + lesson.discussion.map(item =>
          '<li><strong>' + escape(item.question) + '</strong>' + item.followups.map(question =>
            '<p class="fx-follow">' + escape(question) + '</p>'
          ).join('') + '</li>'
        ).join('') + '</ol>';
    }
    return p('Your tutor will give you feedback on these four areas.') +
      '<div class="fx-feedback-topics">' + course.feedback.map(item =>
        '<div><h3>' + escape(item.title) + '</h3>' + p(item.description) + '</div>'
      ).join('') + '</div>' +
      '<p class="fx-support">Listen to your tutor’s feedback, then try one improved sentence or answer.</p>';
  }

  function tutorNotes(id, lesson) {
    if (id !== 'reading') return p(course.tutorGuidance[id]);
    return p(course.tutorGuidance.reading) + '<h3 class="fx-support">Comprehension answers</h3><ol>' +
      [lesson.reading.answer, ...lesson.reading.viewpoints.map(view => view.answer)]
        .map(answer => '<li>' + escape(answer) + '</li>').join('') + '</ol>';
  }

  function render() {
    const lesson = lessons.find(item => item.id === state.lessonId);
    levelSelect.value = lesson.level;
    lessonSelect.innerHTML = lessons.filter(item => item.level === lesson.level).map(item =>
      '<option value="' + escape(item.id) + '">' + item.number + '. ' + escape(item.title) + '</option>'
    ).join('');
    lessonSelect.value = lesson.id;
    root.dataset.view = state.view;
    root.style.colorScheme = state.appearance;
    appearance.value = state.appearance;
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.viewChoice === state.view)));
    root.querySelector('#fx-lesson-title').textContent = lesson.title;
    root.querySelector('#wp-level-label').textContent = lesson.level + ' · Lesson ' + lesson.number;
    root.querySelector('.fx-nav').innerHTML = course.sections.map(section =>
      '<a href="#wp-' + section.id + '">' + escape(section.heading) + '</a>'
    ).join('');
    root.querySelector('#wp-sections').innerHTML = course.sections.map(section => {
      const style = section.id === 'discussion' ? ' fx-discuss' : section.id === 'feedback' ? ' fx-footer-section' : '';
      return '<section id="wp-' + section.id + '" class="fx-stage' + style + '" aria-labelledby="wp-' + section.id + '-title">' +
        '<div class="fx-material"><header class="fx-section-title"><h2 id="wp-' + section.id + '-title">' +
        escape(section.heading) + '</h2><span class="fx-time">' + section.minutes + ' min</span></header>' +
        sectionBody(section.id, lesson) + '</div><aside class="fx-notes"' +
        (state.view === 'student' ? ' hidden' : '') + '><h3>Tutor guide</h3>' +
        tutorNotes(section.id, lesson) + '</aside></section>';
    }).join('');
  }

  function restore(saved) {
    const values = saved?.privateContent;
    if (lessons.some(lesson => lesson.id === values?.lessonId)) state.lessonId = values.lessonId;
    if (['tutor', 'student'].includes(values?.view)) state.view = values.view;
    if (['light', 'dark'].includes(values?.appearance)) state.appearance = values.appearance;
    render();
  }

  function save() {
    const lesson = lessons.find(item => item.id === state.lessonId);
    window.openai?.setWidgetState?.({
      modelContent: { lessonId: lesson.id, title: lesson.title, level: lesson.level },
      privateContent: { ...state },
    })?.catch(() => {});
  }

  levelSelect.addEventListener('change', () => {
    state.lessonId = lessons.find(lesson => lesson.level === levelSelect.value).id;
    render();
    save();
  });
  lessonSelect.addEventListener('change', () => {
    state.lessonId = lessonSelect.value;
    render();
    save();
  });
  appearance.addEventListener('change', () => {
    state.appearance = appearance.value;
    render();
    save();
  });
  viewButtons.forEach(button => button.addEventListener('click', () => {
    state.view = button.dataset.viewChoice;
    render();
    save();
  }));
  window.addEventListener('openai:set_globals', event => {
    if (event.detail?.globals?.widgetState) restore(event.detail.globals.widgetState);
  });
  restore(window.openai?.widgetState);
})();
