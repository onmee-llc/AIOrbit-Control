/*
 * Copyright 2024 Onmee LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

const path = require('path');
const locale = require('../../../shared/locale');
const {PAGINATION_COUNT} = require('../_utils/constants');

module.exports = {
  env: process.env.ELEVENTY_ENV || 'dev',
  isProd: () => process.env.ELEVENTY_ENV === 'prod',
  percy: process.env.PERCY || false,
  contentDir: path.join('src/site/content/', process.env.ELEVENTY_LANG || ''),
  title: 'AIOrbit Control',
  titleVariation: 'Dashboard',
  tagline: 'Central Command for Agentic AI Marketing Workflows',
  defaultLocale: locale.defaultLocale,
  url: 'https://aiorbitcontrol.web.app',
  buildDate: new Date(),
  repo: 'https://github.com/onmee-llc/AIOrbit-Control',
  subscribe: '',
  subscribeForm: '',
  thumbnail: '',
  isBannerEnabled: false,
  banner: '',
  paginationCount: PAGINATION_COUNT,
  imgixDomain: 'aiorbit-control.imgix.net',
  bucket: '',
  gitlocalize: '',

  // Monitored platforms
  platforms: [
    {
      id: 'gearpickle',
      name: 'GearPickle',
      url: 'https://gearpickle.com',
      icon: '/images/dashboard/icon-gearpickle.svg',
    },
    {
      id: 'tssaudio',
      name: 'TSS Audio',
      url: 'https://tssaudio.vn',
      icon: '/images/dashboard/icon-tssaudio.svg',
    },
    {
      id: 'onmee',
      name: 'Onmee',
      url: 'https://onmee.vn',
      icon: '/images/dashboard/icon-onmee.svg',
    },
  ],

  analytics: {
    ids: {
      gtm: '',
    },
    version: 15,
  },
  firebase: {
    prod: {
      apiKey: '',
      authDomain: 'aiorbit-control.firebaseapp.com',
      databaseURL: '',
      projectId: 'aiorbit-control',
      storageBucket: 'aiorbit-control.appspot.com',
      messagingSenderId: '',
      appId: '',
      measurementId: '',
    },
    staging: {
      apiKey: '',
      authDomain: 'aiorbit-control-staging.firebaseapp.com',
      databaseURL: '',
      projectId: 'aiorbit-control-staging',
      storageBucket: 'aiorbit-control-staging.appspot.com',
      messagingSenderId: '',
      appId: '',
    },
  },
  maps: {
    apiKey: '',
  },
  recaptchaSiteKey: '',
};
