<!-- src/views/IntroView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="intro-main">

      <!-- HERO -->
      <section class="hero">
        <div class="hero-layout">
          <!-- 좌측 텍스트 -->
          <div class="hero-content">
            <h1 class="hero-headline">
              <span class="hero-line1">ERD와 실제 DB를</span>
              <span class="hero-line2">하나로 <span v-for="(char, i) in moeumChars" :key="i" class="moeum-char">{{ char }}</span></span>
            </h1>
            <div class="hero-cta-group" data-animate="fade-up" data-delay="500">
              <button class="btn-primary" @click="goProjects">프로젝트 연결하기</button>
              <button class="btn-ghost" @click="goDocs">문서 보기</button>
            </div>
          </div>

          <!-- 우측 CSS ERD 목업 -->
          <div class="hero-mockup" aria-hidden="true" data-animate="fade-left" data-delay="200">
            <div class="mockup-topbar">
              <span class="mockup-dot"></span>
              <span class="mockup-dot"></span>
              <span class="mockup-dot"></span>
              <span class="mockup-dbname">my_service</span>
            </div>
            <div class="mockup-content">
              <div class="mockup-sidebar">
                <div class="mockup-sidebar-label">Tables</div>
                <div class="mockup-sidebar-item active">users</div>
                <div class="mockup-sidebar-item">orders</div>
                <div class="mockup-sidebar-item">products</div>
              </div>
              <div class="mockup-canvas" ref="canvasRef">
                <div class="mockup-table" style="top:16px;left:16px">
                  <div class="mockup-table-name">users</div>
                  <div class="mockup-col pk" ref="fromRowRef">id <span class="col-type">BIGINT</span></div>
                  <div class="mockup-col">email <span class="col-type">VARCHAR</span></div>
                  <div class="mockup-col">created_at <span class="col-type">DATETIME</span></div>
                </div>
                <div class="mockup-table" style="top:16px;right:16px">
                  <div class="mockup-table-name">orders</div>
                  <div class="mockup-col pk">id <span class="col-type">BIGINT</span></div>
                  <div class="mockup-col fk" ref="toRowRef">user_id <span class="col-type">BIGINT</span></div>
                  <div class="mockup-col">status <span class="col-type">VARCHAR</span></div>
                </div>
                <!-- SVG 연결선 -->
                <svg class="mockup-connector" style="overflow:visible">
                  <path v-if="connectorPath" :d="connectorPath" stroke="var(--dtms-primary)" stroke-width="1.5" fill="none" stroke-dasharray="4 2"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- STATS -->
      <section class="section stats-section">
        <div class="stats-grid">
          <div
            v-for="(stat, i) in STATS"
            :key="i"
            class="stat-item"
            data-animate="fade-up"
            :data-delay="i * 120"
          >
            <div
              class="stat-number"
              :ref="(el) => (statRefs[i] = el as HTMLElement | null)"
            >{{ stat.value }}{{ stat.suffix }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </div>
      </section>

      <!-- PROBLEM -->
      <section class="section">
        <h2 class="section-title" data-animate="fade-up" data-delay="100">개발팀이 반복적으로 겪는 3가지 DB 관리 문제</h2>
        <div class="problem-grid">
          <!-- 카드 1 -->
          <div class="problem-card" data-animate="fade-up" data-delay="150">
            <div class="problem-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <circle cx="13" cy="20" r="9"/>
                <circle cx="27" cy="20" r="9"/>
                <line x1="13" y1="11" x2="13" y2="29" stroke-dasharray="3 2"/>
                <line x1="27" y1="11" x2="27" y2="29" stroke-dasharray="3 2"/>
              </svg>
            </div>
            <h3 class="problem-title">ERD, 실제 DB간의 일관성 부족</h3>
            <p class="problem-desc">ERD 도구는 그림만 제공합니다. DDL은 수동으로 따로 작성하고, ERD와 실제 DB는 쉽게 불일치합니다.</p>
          </div>
          <!-- 카드 2 -->
          <div class="problem-card" data-animate="fade-up" data-delay="270">
            <div class="problem-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <circle cx="20" cy="8" r="4"/>
                <circle cx="8" cy="32" r="4"/>
                <circle cx="32" cy="32" r="4"/>
                <line x1="20" y1="12" x2="14" y2="28"/>
                <line x1="20" y1="12" x2="26" y2="28"/>
                <line x1="14" y1="28" x2="8" y2="28"/>
                <line x1="26" y1="28" x2="32" y2="28"/>
              </svg>
            </div>
            <h3 class="problem-title">환경 간 스키마 불일치</h3>
            <p class="problem-desc">ERD 수정 후 ALTER를 수동 작성하고, 버전 히스토리가 없어 Dev/Staging/Prod가 언제 달라졌는지 파악하기 어렵습니다.</p>
          </div>
          <!-- 카드 3 -->
          <div class="problem-card" data-animate="fade-up" data-delay="390">
            <div class="problem-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <rect x="4" y="4" width="14" height="14" rx="2"/>
                <rect x="22" y="4" width="14" height="14" rx="2"/>
                <rect x="4" y="22" width="14" height="14" rx="2"/>
                <rect x="22" y="22" width="14" height="14" rx="2"/>
                <circle cx="29" cy="29" r="5" fill="#fff" stroke="var(--dtms-primary)"/>
                <line x1="27" y1="29" x2="31" y2="29"/>
                <line x1="29" y1="27" x2="29" y2="31"/>
              </svg>
            </div>
            <h3 class="problem-title">멀티 서비스 DB 가시성 부족</h3>
            <p class="problem-desc">여러 서비스의 DB 구조를 한 곳에서 보기 어렵고, 서비스가 늘수록 스키마 파악 비용이 급격히 증가합니다.</p>
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS -->
      <section class="section how-section">
        <h2 class="section-title" data-animate="fade-up">3단계로 시작하는 DB 거버넌스</h2>
        <div class="how-timeline">
          <div class="how-step" data-animate="fade-up" data-delay="0">
            <div class="how-step-num">01</div>
            <div class="how-step-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <rect x="4" y="4" width="24" height="6" rx="1"/>
                <circle cx="16" cy="22" r="6"/>
                <line x1="16" y1="10" x2="16" y2="16"/>
              </svg>
            </div>
            <h3 class="how-step-title">DB 연결</h3>
            <p class="how-step-desc">프로젝트 생성 시 DB 호스트·포트·자격증명을 입력합니다. Spring Boot Starter를 추가하면 앱 기동 시 스키마가 자동 등록됩니다.</p>
          </div>
          <div class="how-arrow" aria-hidden="true">→</div>
          <div class="how-step" data-animate="fade-up" data-delay="120">
            <div class="how-step-num">02</div>
            <div class="how-step-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <rect x="4" y="8" width="10" height="16" rx="1"/>
                <rect x="18" y="8" width="10" height="16" rx="1"/>
                <line x1="14" y1="16" x2="18" y2="16" stroke-dasharray="2 1"/>
                <line x1="7" y1="13" x2="11" y2="13"/>
                <line x1="7" y1="17" x2="11" y2="17"/>
              </svg>
            </div>
            <h3 class="how-step-title">ERD 설계</h3>
            <p class="how-step-desc">GUI 에디터에서 테이블과 컬럼을 추가·수정하면 DDL이 실시간으로 생성됩니다. 변경 사항은 즉시 검증됩니다.</p>
          </div>
          <div class="how-arrow" aria-hidden="true">→</div>
          <div class="how-step" data-animate="fade-up" data-delay="240">
            <div class="how-step-num">03</div>
            <div class="how-step-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <path d="M6 16 A10 10 0 1 1 16 26"/>
                <polyline points="6,16 6,22 12,22"/>
                <path d="M22 10 L26 14 L22 18" fill="none"/>
              </svg>
            </div>
            <h3 class="how-step-title">동기화 &amp; 배포</h3>
            <p class="how-step-desc">ERD 변경이 Migration으로 자동 생성됩니다. 위험도 분석 후 승인 게이트를 통과해 안전하게 DB에 반영됩니다.</p>
          </div>
        </div>
      </section>

      <!-- SOLUTION -->
      <section class="section solution">
        <div class="solution-layout">
          <!-- 좌측 아키텍처 다이어그램 -->
          <div class="arch-diagram" aria-hidden="true" data-animate="fade-right">
            <div class="arch-box">ERD 설계 (GUI)</div>
            <div class="arch-arrow-v">↓</div>
            <div class="arch-box highlight">DDL 자동 생성</div>
            <div class="arch-arrow-v">↓</div>
            <div class="arch-box">Migration Queue</div>
            <div class="arch-arrow-v">↓</div>
            <div class="arch-row-gate">
              <div class="arch-box gate">Review Gate <span class="blocked-badge">BLOCKED</span></div>
              <div class="arch-gate-note">승인 전 차단</div>
            </div>
            <div class="arch-arrow-v">↓</div>
            <div class="arch-box">DB 동기화 / Deploy</div>
            <!-- 보조 흐름 -->
            <div class="arch-aux">
              <div class="arch-aux-box">Spring Boot Starter</div>
              <div class="arch-aux-arrow">→</div>
              <div class="arch-aux-box">Schema Auto-Register</div>
            </div>
          </div>

          <!-- 우측 설명 -->
          <div class="solution-text">
            <h2 class="section-title" data-animate="fade-up" data-delay="100">모음이 ERD와 DB 사이의<br>간극을 없애는 방법</h2>
            <p class="section-desc" data-animate="fade-up" data-delay="200">ERD 수정이 곧 DDL이 되고, 모든 변경이 검증된 Migration으로 관리됩니다. 수동 작업 없이 안전하게.</p>
            <ul class="check-list" data-animate="fade-up" data-delay="300">
              <li>GUI에서 ERD를 수정하면 DDL이 자동 생성됩니다</li>
              <li>모든 스키마 변경은 Migration으로 버전 관리됩니다</li>
              <li>위험 DDL은 승인 없이 배포 단계로 진입할 수 없습니다</li>
              <li>Spring Boot Starter 하나로 서비스 DB를 자동 등록합니다</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- FEATURES -->
      <section class="section features">
        <div class="features-header" data-animate="fade-up">
          <h2 class="section-title">DB 거버넌스를 위한 4가지 핵심 기능</h2>
        </div>
        <div class="features-grid">
          <div class="feature-card" data-animate="fade-up" data-delay="0">
            <div class="feature-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <rect x="4" y="8" width="10" height="16" rx="1"/>
                <rect x="18" y="8" width="10" height="16" rx="1"/>
                <line x1="14" y1="16" x2="18" y2="16" stroke-dasharray="2 1"/>
                <line x1="7" y1="13" x2="11" y2="13"/>
                <line x1="7" y1="17" x2="11" y2="17"/>
                <line x1="7" y1="21" x2="11" y2="21"/>
              </svg>
            </div>
            <h3 class="feature-title">ERD 기반 스키마 설계</h3>
            <p class="feature-desc">GUI에서 테이블과 컬럼을 직접 편집하면 DDL이 자동 생성됩니다. 설계와 실행이 분리되지 않습니다.</p>
          </div>
          <div class="feature-card" data-animate="fade-up" data-delay="120">
            <div class="feature-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <path d="M6 16 A10 10 0 1 1 16 26"/>
                <polyline points="6,16 6,22 12,22"/>
                <line x1="16" y1="10" x2="16" y2="16"/>
                <line x1="16" y1="16" x2="20" y2="20"/>
              </svg>
            </div>
            <h3 class="feature-title">실제 DB 동기화</h3>
            <p class="feature-desc">ERD와 실제 DB를 비교해 Migration 스크립트를 자동 생성하고, 클릭 한 번으로 동기화 상태를 확인합니다.</p>
          </div>
          <div class="feature-card" data-animate="fade-up" data-delay="240">
            <div class="feature-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <path d="M16 4 L28 10 L28 18 C28 24 22 28 16 30 C10 28 4 24 4 18 L4 10 Z"/>
                <polyline points="11,16 14,19 21,12"/>
              </svg>
            </div>
            <h3 class="feature-title">환경별 승인 게이트</h3>
            <p class="feature-desc">Workspace 단위로 Development, Staging, Production 환경을 분리하고 위험 변경은 승인 없이 배포할 수 없습니다.</p>
          </div>
          <div class="feature-card" data-animate="fade-up" data-delay="360">
            <div class="feature-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="var(--dtms-primary)" stroke-width="1.8">
                <rect x="4" y="6" width="24" height="6" rx="1"/>
                <rect x="4" y="16" width="24" height="6" rx="1"/>
                <line x1="16" y1="12" x2="16" y2="16"/>
                <line x1="8" y1="22" x2="8" y2="28"/>
                <line x1="16" y1="22" x2="16" y2="28"/>
                <line x1="24" y1="22" x2="24" y2="28"/>
              </svg>
            </div>
            <h3 class="feature-title">Spring Boot 자동 등록</h3>
            <p class="feature-desc">애플리케이션 기동 시 DB 메타데이터를 수집해 자동 등록합니다. 여러 서비스의 스키마를 한곳에서 관리합니다.</p>
          </div>
        </div>
      </section>

      <!-- MIGRATION PREVIEW -->
      <section class="section migration-preview-section">
        <div class="migration-layout">
          <div class="migration-text" data-animate="fade-right">
            <h2 class="section-title">자동 생성되는 Migration 스크립트</h2>
            <p class="section-desc">ERD 변경사항이 검증된 SQL로 즉시 변환됩니다. 위험도 분석으로 배포 전 영향 범위를 파악하세요.</p>
            <div class="risk-badges">
              <div class="risk-badge-item">
                <span class="risk-badge low">LOW</span>
                <span class="risk-desc">신규 칼럼 추가, 인덱스 생성</span>
              </div>
              <div class="risk-badge-item">
                <span class="risk-badge medium">MEDIUM</span>
                <span class="risk-desc">칼럼 타입 변경, NOT NULL 제약</span>
              </div>
              <div class="risk-badge-item">
                <span class="risk-badge high">HIGH</span>
                <span class="risk-desc">테이블/칼럼 삭제, 기존 데이터 영향</span>
              </div>
            </div>
          </div>
          <div class="migration-code-panel" data-animate="fade-left">
            <div class="code-panel-topbar">
              <span class="code-panel-dot"></span>
              <span class="code-panel-dot"></span>
              <span class="code-panel-dot"></span>
              <span class="code-panel-filename">migration_023.sql</span>
            </div>
            <pre class="code-panel-body"><code>-- Migration #23  2024-03-15
-- Risk: MEDIUM ⚠

ALTER TABLE orders
  ADD COLUMN coupon_id BIGINT NULL,
  ADD COLUMN discount_amount DECIMAL(10,2) DEFAULT 0;

ALTER TABLE users
  MODIFY COLUMN email VARCHAR(320) NOT NULL;  -- ⚠ 데이터 검증 필요

CREATE INDEX idx_orders_coupon
  ON orders (coupon_id);</code></pre>
          </div>
        </div>
      </section>

      <!-- WHY DTMS -->
      <section class="section why">
        <div class="why-header" data-animate="fade-up">
          <h2 class="section-title">기존 방식과 모음의 차이</h2>
        </div>
        <div class="why-layout">
          <div class="why-col why-col-before" data-animate="fade-right">
            <div class="why-col-header">기존 방식</div>
            <div class="why-row">
              <span class="why-icon no">✕</span>
              <span>ERDCloud/draw.io ERD 후 DDL 수동 작성</span>
            </div>
            <div class="why-row">
              <span class="why-icon no">✕</span>
              <span>Dev/Staging/Prod 스키마가 언제 달라졌는지 추적 어려움</span>
            </div>
            <div class="why-row">
              <span class="why-icon no">✕</span>
              <span>ALTER TABLE을 메시지로 공유하고 수동 실행</span>
            </div>
            <div class="why-row">
              <span class="why-icon no">✕</span>
              <span>신규 서비스 DB 구조 파악에 많은 시간 소요</span>
            </div>
          </div>
          <div class="why-col why-col-after" data-animate="fade-left" data-delay="100">
            <div class="why-col-header">모음</div>
            <div class="why-row">
              <span class="why-icon yes">✓</span>
              <span>ERD 수정이 곧 DDL, 수동 작성 없음</span>
            </div>
            <div class="why-row">
              <span class="why-icon yes">✓</span>
              <span>환경별 Workspace로 구조 불일치 방지</span>
            </div>
            <div class="why-row">
              <span class="why-icon yes">✓</span>
              <span>Migration 이력과 승인 체계로 안전한 배포</span>
            </div>
            <div class="why-row">
              <span class="why-icon yes">✓</span>
              <span>라이브 ERD로 서비스 DB 구조 즉시 확인</span>
            </div>
          </div>
        </div>
      </section>

      <!-- FINAL CTA -->
      <section class="cta-section">
        <div class="cta-inner">
          <h2 class="cta-title" data-animate="fade-up" data-delay="100">스키마 관리, 이제 5분 안에 시작하세요</h2>
          <p class="cta-desc" data-animate="fade-up" data-delay="200">설정 파일 없이, 텍스트 문서 없이, 수동 마이그레이션 없이 운영하세요.</p>
          <div class="cta-code-block" data-animate="fade-up" data-delay="300">
            <code>implementation 'io.moeum:moeum-spring-boot-starter:1.0.0'</code>
          </div>
          <button class="btn-primary large" data-animate="fade-up" data-delay="400" @click="goProjects">프로젝트 연결하기</button>
        </div>
      </section>

    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";

const router = useRouter();

const goProjects = () => router.push({ name: "projectList" });
const goDocs = () => router.push({ name: "docs" });

// STATS 카운트업
const statRefs = ref<(HTMLElement | null)[]>([]);
const STATS = [
  { value: 2, suffix: '', label: '지원 DB (MySQL · PostgreSQL)' },
  { value: 100, suffix: '%', label: 'ERD → DDL 자동 변환' },
  { value: 0, suffix: '', label: '수동 ALTER 작성 횟수' },
  { value: 1, suffix: '줄', label: 'Spring Boot Starter 설정' },
];

function animateCount(el: HTMLElement, target: number, suffix = '') {
  let startTime = 0;
  const duration = 1200;
  const step = (timestamp: number) => {
    if (!startTime) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ERD connector
const canvasRef = ref<HTMLElement | null>(null);
const fromRowRef = ref<HTMLElement | null>(null);
const toRowRef = ref<HTMLElement | null>(null);
const connectorPath = ref("");

function calcConnector() {
  const canvas = canvasRef.value;
  const from = fromRowRef.value;
  const to = toRowRef.value;
  if (!canvas || !from || !to) return;

  const cr = canvas.getBoundingClientRect();
  const fr = from.getBoundingClientRect();
  const tr = to.getBoundingClientRect();

  const x1 = fr.right - cr.left;
  const y1 = (fr.top + fr.bottom) / 2 - cr.top;
  const x2 = tr.left - cr.left;
  const y2 = (tr.top + tr.bottom) / 2 - cr.top;
  const mx = (x1 + x2) / 2;

  connectorPath.value = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

// Scroll animation observer
let scrollObserver: IntersectionObserver | null = null;
let statsObserver: IntersectionObserver | null = null;

// MOEUM 문자 애니메이션
const TARGET = "MOEUM";
const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@!&%";
const moeumChars = ref(TARGET.split(""));

onMounted(() => {
  TARGET.split("").forEach((finalChar, index) => {
    const delay = index * 120;
    const maxIterations = 10 + index * 3;
    let iterations = 0;

    setTimeout(() => {
      const interval = setInterval(() => {
        if (iterations >= maxIterations) {
          moeumChars.value[index] = finalChar;
          clearInterval(interval);
        } else {
          moeumChars.value[index] = POOL[Math.floor(Math.random() * POOL.length)] ?? finalChar;
          iterations++;
        }
      }, 45);
    }, delay);
  });

  nextTick(calcConnector);
  window.addEventListener("resize", calcConnector);

  // Stats countup observer
  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            STATS.forEach((stat, i) => {
              const el = statRefs.value[i];
              if (el) animateCount(el, stat.value, stat.suffix);
            });
            statsObserver?.disconnect();
          }
        });
      },
      { threshold: 0.4 },
    );
    statsObserver.observe(statsSection);
  }

  // Scroll animation
  scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const delay = Number(el.dataset.delay ?? 0);
          setTimeout(() => el.classList.add("is-visible"), delay);
          scrollObserver?.unobserve(el);
        }
      });
    },
    { threshold: 0.12 },
  );
  document
    .querySelectorAll("[data-animate]")
    .forEach((el) => scrollObserver!.observe(el));
});

onUnmounted(() => {
  window.removeEventListener("resize", calcConnector);
  scrollObserver?.disconnect();
  statsObserver?.disconnect();
});
</script>

<style scoped>
/* 스크롤 애니메이션 초기 상태 */
[data-animate] {
  opacity: 0;
  transition:
    opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

[data-animate="fade-up"] {
  transform: translateY(28px);
}

[data-animate="fade-right"] {
  transform: translateX(-36px);
}

[data-animate="fade-left"] {
  transform: translateX(36px);
}

[data-animate].is-visible {
  opacity: 1;
  transform: translate(0, 0);
}

/* 기본 레이아웃 */
.page {
  min-height: 100vh;
  background: var(--dtms-bg);
  color: var(--dtms-text-primary);
  font-size: 1rem;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
}

.intro-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 60px;
}

/* 섹션 공통 */
.section {
  padding: 64px 0;
  border-bottom: 1px solid var(--dtms-border);
}

.section:last-of-type {
  border-bottom: none;
}

.section-label {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dtms-primary);
  margin-bottom: 16px;
}

.section-title {
  font-size: 1.75rem;
  font-weight: 600;
  color: var(--dtms-text-primary);
  letter-spacing: -0.02em;
  line-height: 1.3;
  margin: 0 0 16px;
}

.section-desc {
  font-size: 0.95rem;
  color: var(--dtms-text-muted);
  line-height: 1.65;
  margin: 0 0 40px;
  max-width: 480px;
}

/* HERO */
.hero {
  padding: 64px 0;
  border-bottom: 1px solid var(--dtms-border);
}

.hero-layout {
  display: flex;
  gap: 56px;
  align-items: center;
}

.hero-content {
  flex: 1;
}

.hero-headline {
  font-size: 2rem;
  font-weight: 700;
  color: var(--dtms-text-primary);
  letter-spacing: -0.03em;
  line-height: 1.2;
  margin: 0 0 24px;
}

.hero-headline span {
  font-weight: inherit;
}

@keyframes fadeSlideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-line1 {
  display: block;
  font-weight: inherit;
  animation: fadeSlideUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.hero-line2 {
  display: block;
  margin-top: 16px;
  font-weight: inherit;
  animation: fadeSlideUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.25s both;
}

.moeum-char {
  font-family: inherit;
  font-size: inherit;
  font-weight: inherit;
  letter-spacing: inherit;
  color: var(--dtms-primary);
  display: inline;
}

.hero-cta-group {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

/* 버튼 */
.btn-primary {
  padding: 8px 16px;
  background: var(--dtms-primary);
  color: #ffffff;
  border: 1px solid var(--dtms-primary);
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease;
}

.btn-primary:hover {
  background: #1d4ed8;
}

.btn-primary.large {
  padding: 10px 24px;
  font-size: 0.86rem;
}

.btn-ghost {
  padding: 8px 14px;
  background: var(--dtms-surface);
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
}

.btn-ghost:hover {
  border-color: var(--dtms-primary);
  color: var(--dtms-primary);
  background: rgba(37, 99, 235, 0.04);
}

/* CSS ERD 목업 */
.hero-mockup {
  flex: 1;
  position: relative;
  background: var(--dtms-surface);
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  box-shadow: var(--dtms-shadow-sm);
  overflow: hidden;
  min-height: 280px;
}

.mockup-topbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 11px 16px;
  background: var(--dtms-surface-muted);
  border-bottom: 1px solid var(--dtms-border);
}

.mockup-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #d1d5db;
  flex-shrink: 0;
}

.mockup-dbname {
  font-size: 0.75rem;
  color: var(--dtms-text-muted);
  margin-left: 8px;
  font-family: "Pretendard", sans-serif;
}

.mockup-content {
  display: flex;
  height: calc(100% - 42px);
  min-height: 238px;
}

.mockup-sidebar {
  width: 100px;
  border-right: 1px solid var(--dtms-border);
  padding: 12px 0;
  background: var(--dtms-surface-muted);
  flex-shrink: 0;
}

.mockup-sidebar-label {
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dtms-text-subtle);
  padding: 0 12px 8px;
}

.mockup-sidebar-item {
  font-size: 0.75rem;
  color: var(--dtms-text-muted);
  padding: 5px 12px;
  cursor: default;
}

.mockup-sidebar-item.active {
  color: var(--dtms-primary);
  background: var(--dtms-primary-soft);
  font-weight: 500;
}

.mockup-canvas {
  flex: 1;
  position: relative;
  padding: 0;
  overflow: hidden;
}

.mockup-table {
  position: absolute;
  background: var(--dtms-surface);
  border: 1px solid var(--dtms-border);
  border-radius: 6px;
  min-width: 130px;
  font-size: 0.6875rem;
  box-shadow: var(--dtms-shadow-sm);
}

.mockup-table-name {
  background: var(--dtms-surface-muted);
  border-bottom: 1px solid var(--dtms-border);
  padding: 6px 10px;
  font-weight: 600;
  font-size: 0.6875rem;
  color: var(--dtms-text-primary);
  border-radius: 8px 8px 0 0;
}

.mockup-col {
  padding: 4px 10px;
  color: var(--dtms-text-muted);
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.mockup-col.pk {
  color: var(--dtms-primary);
  font-weight: 500;
}

.mockup-col.fk {
  color: #E07B39;
}

.col-type {
  color: var(--dtms-text-subtle);
  font-size: 0.625rem;
  flex-shrink: 0;
}

.mockup-connector {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* PROBLEM 카드 그리드 */
.problem-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 32px;
}

.problem-card {
  background: var(--dtms-surface);
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 28px;
  transition: border-color 0.12s, box-shadow 0.12s, transform 0.06s;
}

.problem-card:hover {
  border-color: #c7d2fe;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  transform: translateY(-2px);
}

.problem-icon {
  margin-bottom: 16px;
}

.problem-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--dtms-text-primary);
  margin: 0 0 10px;
}

.problem-desc {
  font-size: 0.875rem;
  color: var(--dtms-text-muted);
  line-height: 1.7;
  margin: 0;
}

/* SOLUTION */
.solution-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 64px;
  align-items: center;
}

/* 아키텍처 다이어그램 */
.arch-diagram {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0;
}

.arch-box {
  border: 1px solid var(--dtms-border);
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--dtms-text-primary);
  background: var(--dtms-surface);
  width: 100%;
  box-sizing: border-box;
}

.arch-box.highlight {
  border-color: var(--dtms-primary);
  color: var(--dtms-primary);
}

.arch-box.gate {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.blocked-badge {
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--dtms-danger);
  background: #FEF2F2;
  border: 1px solid #FECACA;
  padding: 2px 8px;
  border-radius: 4px;
}

.arch-arrow-v {
  color: var(--dtms-text-subtle);
  font-size: 1.1rem;
  text-align: center;
  width: 100%;
  line-height: 2;
}

.arch-row-gate {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.arch-gate-note {
  font-size: 0.75rem;
  color: var(--dtms-text-subtle);
  white-space: nowrap;
  flex-shrink: 0;
}

.arch-aux {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px dashed var(--dtms-border);
  width: 100%;
}

.arch-aux-box {
  border: 1.5px dashed #d1d5db;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 0.75rem;
  color: var(--dtms-text-subtle);
  background: var(--dtms-surface-muted);
  white-space: nowrap;
}

.arch-aux-arrow {
  color: var(--dtms-text-subtle);
  flex-shrink: 0;
}

/* 체크리스트 */
.check-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.check-list li {
  padding-left: 26px;
  position: relative;
  font-size: 0.9375rem;
  color: var(--dtms-text-primary);
  line-height: 1.6;
}

.check-list li::before {
  content: "✓";
  position: absolute;
  left: 0;
  color: var(--dtms-primary);
  font-weight: 600;
}

/* FEATURES 카드 그리드 */
.features-header {
  margin-bottom: 32px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.feature-card {
  background: var(--dtms-surface);
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 28px;
  transition: border-color 0.12s, box-shadow 0.12s, transform 0.06s;
}

.feature-card:hover {
  border-color: #c7d2fe;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  transform: translateY(-2px);
}

.feature-icon {
  margin-bottom: 16px;
}

.feature-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--dtms-text-primary);
  margin: 0 0 10px;
}

.feature-desc {
  font-size: 0.875rem;
  color: var(--dtms-text-muted);
  line-height: 1.7;
  margin: 0;
}

/* WHY DTMS */
.why-header {
  margin-bottom: 32px;
}

.why-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  overflow: hidden;
}

.why-col-header {
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 14px 24px;
  border-bottom: 1px solid var(--dtms-border);
}

.why-col-before .why-col-header {
  background: var(--dtms-surface-muted);
  color: var(--dtms-text-subtle);
  border-right: 1px solid var(--dtms-border);
}

.why-col-after .why-col-header {
  background: var(--dtms-surface);
  color: var(--dtms-primary);
}

.why-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 24px;
  font-size: 0.9375rem;
  line-height: 1.5;
  border-bottom: 1px solid var(--dtms-border);
}

.why-row:last-child {
  border-bottom: none;
}

.why-col-before .why-row {
  color: var(--dtms-text-muted);
  background: var(--dtms-surface-muted);
  border-right: 1px solid var(--dtms-border);
}

.why-col-after .why-row {
  color: var(--dtms-text-primary);
  background: var(--dtms-surface);
}

.why-icon {
  flex-shrink: 0;
  font-style: normal;
  font-weight: 600;
  font-size: 0.9rem;
  margin-top: 1px;
}

.why-icon.no {
  color: var(--dtms-danger);
}

.why-icon.yes {
  color: var(--dtms-primary);
}

/* CTA */
.cta-section {
  padding: 48px 0;
}

.cta-inner {
  background: var(--dtms-surface-muted);
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 48px 40px;
  text-align: center;
}

.cta-title {
  font-size: 1.75rem;
  font-weight: 600;
  color: var(--dtms-text-primary);
  letter-spacing: -0.02em;
  margin: 0 0 12px;
}

.cta-desc {
  font-size: 0.9375rem;
  color: var(--dtms-text-muted);
  margin: 0 0 24px;
  line-height: 1.6;
}

.cta-code-block {
  display: inline-block;
  background: var(--dtms-surface);
  border: 1px solid var(--dtms-border);
  border-radius: 8px;
  padding: 12px 20px;
  margin-bottom: 28px;
}

.cta-code-block code {
  font-family: "Fira Code", "Consolas", monospace;
  font-size: 0.875rem;
  color: var(--dtms-primary);
}

/* STATS */
.stats-section {
  padding: 48px 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  text-align: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.stat-number {
  font-size: 2.75rem;
  font-weight: 700;
  color: var(--dtms-primary);
  letter-spacing: -0.04em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  min-width: 4ch;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--dtms-text-muted);
  line-height: 1.45;
  max-width: 140px;
}

/* HOW IT WORKS */
.how-timeline {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-top: 40px;
}

.how-step {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}

.how-step-num {
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--dtms-primary);
  background: var(--dtms-primary-soft);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.how-step-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.how-step-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--dtms-text-primary);
  margin: 0;
}

.how-step-desc {
  font-size: 0.875rem;
  color: var(--dtms-text-muted);
  line-height: 1.7;
  margin: 0;
}

.how-arrow {
  font-size: 1.5rem;
  color: var(--dtms-text-subtle);
  margin-top: 10px;
  flex-shrink: 0;
  line-height: 1;
}

/* MIGRATION PREVIEW */
.migration-layout {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 48px;
  align-items: center;
}

.risk-badges {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
}

.risk-badge-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.risk-badge {
  display: inline-block;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 3px 10px;
  border-radius: 4px;
  flex-shrink: 0;
  min-width: 68px;
  text-align: center;
}

.risk-badge.low {
  background: rgba(22, 163, 74, 0.1);
  color: #16a34a;
  border: 1px solid rgba(22, 163, 74, 0.25);
}

.risk-badge.medium {
  background: rgba(217, 119, 6, 0.1);
  color: #d97706;
  border: 1px solid rgba(217, 119, 6, 0.25);
}

.risk-badge.high {
  background: rgba(220, 38, 38, 0.1);
  color: var(--dtms-danger);
  border: 1px solid rgba(220, 38, 38, 0.25);
}

.risk-desc {
  font-size: 0.875rem;
  color: var(--dtms-text-muted);
  line-height: 1.5;
}

.migration-code-panel {
  background: #0f172a;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.code-panel-topbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: #1e293b;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.code-panel-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #475569;
  flex-shrink: 0;
}

.code-panel-filename {
  font-size: 0.75rem;
  color: #94a3b8;
  margin-left: 8px;
  font-family: "Fira Code", "Consolas", monospace;
}

.code-panel-body {
  margin: 0;
  padding: 20px 24px;
  overflow-x: auto;
}

.code-panel-body code {
  font-family: "Fira Code", "Consolas", monospace;
  font-size: 0.8125rem;
  color: #e2e8f0;
  line-height: 1.8;
  white-space: pre;
}

/* 반응형 */
@media (max-width: 1024px) {
  .hero-layout {
    flex-direction: column;
    gap: 40px;
  }

  .hero-mockup {
    width: 100%;
    min-height: 240px;
  }

  .solution-layout {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}

@media (max-width: 768px) {
  .intro-main {
    padding: 24px 16px 48px;
  }

  .section {
    padding: 48px 0;
  }

  .problem-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }

  .why-layout {
    grid-template-columns: 1fr;
  }

  .why-col-before .why-col-header,
  .why-col-before .why-row {
    border-right: none;
  }

  .cta-inner {
    padding: 36px 24px;
  }

  /* STATS 2x2 그리드 */
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 32px 16px;
  }

  /* HOW IT WORKS 세로 스택 */
  .how-timeline {
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .how-step {
    width: 100%;
    max-width: 360px;
  }

  .how-arrow {
    transform: rotate(90deg);
    margin-top: 0;
  }

  /* MIGRATION PREVIEW 1칼럼 */
  .migration-layout {
    grid-template-columns: 1fr;
    gap: 32px;
  }

}

@media (max-width: 480px) {
  .hero-headline {
    font-size: 1.75rem;
  }

  .moeum-char {
    font-size: 1.75rem;
  }

  .section-title {
    font-size: 1.5rem;
  }

  .cta-title {
    font-size: 1.5rem;
  }

  .btn-primary.large {
    width: 100%;
  }

  .hero-cta-group {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-cta-group .btn-primary,
  .hero-cta-group .btn-ghost {
    text-align: center;
  }
}
</style>
