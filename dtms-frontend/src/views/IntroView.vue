<!-- src/views/IntroView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="intro-main">
      <!-- 히어로 섹션 -->
      <section class="section hero">
        <div class="hero-label">데이터베이스 스키마 관리 플랫폼</div>
        <h1 class="hero-headline">
          흩어진 스키마를<br />한 곳에서 관리합니다.
        </h1>
        <p class="hero-sub">
          ERD 시각화, 변경 이력 추적, 안전한 마이그레이션 배포까지<br />
          데이터베이스 관리에 필요한 기능을 하나의 플랫폼에서 제공합니다.
        </p>
        <div class="hero-cta-group">
          <button class="btn-primary" @click="goStart">시작하기</button>
          <button class="btn-secondary" @click="goDocs">문서 보기</button>
        </div>
      </section>

      <!-- 문제 제기 섹션 -->
      <section class="section problem">
        <div class="section-label">문제 인식</div>
        <h2 class="section-title">왜 스키마 관리가 어려운가</h2>
        <div class="problem-grid">
          <div class="problem-card">
            <div class="problem-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M4 6h16M4 10h16M4 14h10M4 18h6" stroke-linecap="round" />
              </svg>
            </div>
            <h3>분산된 스키마 정보</h3>
            <p>서비스가 늘어날수록 테이블 구조는 코드, 문서, DB에 분산됩니다. 실제 DB와 문서가 일치하는지 확인하기 어렵습니다.</p>
          </div>
          <div class="problem-card">
            <div class="problem-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <circle cx="12" cy="12" r="8" />
                <path d="M12 7v5l3 3" stroke-linecap="round" />
              </svg>
            </div>
            <h3>변경 이력 추적 불가</h3>
            <p>언제, 누가, 왜 스키마를 변경했는지 파악하기 어렵습니다. 이력이 없으면 문제 발생 시 원인 분석이 지연됩니다.</p>
          </div>
          <div class="problem-card">
            <div class="problem-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round" />
              </svg>
            </div>
            <h3>안전하지 않은 배포</h3>
            <p>검토 없이 진행된 마이그레이션은 데이터 손실로 이어질 수 있습니다. 실수를 방지할 구조적 워크플로우가 없습니다.</p>
          </div>
        </div>
      </section>

      <!-- 해결 방식 섹션 -->
      <section class="section solution">
        <div class="section-inner">
          <div class="section-label">해결 방식</div>
          <h2 class="section-title">모음이 접근하는 방식</h2>
          <p class="section-desc">
            모음은 실제 DB와 ERD를 항상 동기화하는 것을 기본 원칙으로 합니다.<br />
            Spring Boot Starter와 연동하여 기존 프로젝트에 즉시 적용할 수 있으며,<br />
            모든 스키마 변경은 이력으로 기록되고 팀 단위로 공유됩니다.
          </p>
          <div class="solution-list">
            <div class="solution-item">
              <span class="solution-num">01</span>
              <div>
                <strong>ERD와 DB 스키마 동기화</strong>
                <p>ERD 에디터에서 수정한 내용이 실제 DB 구조와 일치하도록 지속적으로 동기화합니다.</p>
              </div>
            </div>
            <div class="solution-item">
              <span class="solution-num">02</span>
              <div>
                <strong>변경 기반 마이그레이션 생성</strong>
                <p>스키마 변경 사항을 분석하여 마이그레이션 스크립트를 자동으로 생성합니다.</p>
              </div>
            </div>
            <div class="solution-item">
              <span class="solution-num">03</span>
              <div>
                <strong>검토 후 배포</strong>
                <p>모든 마이그레이션은 위험도가 분석되며, 검토 프로세스를 통과한 뒤 배포됩니다.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 주요 기능 섹션 -->
      <section class="section features">
        <div class="section-label">주요 기능</div>
        <h2 class="section-title">플랫폼이 제공하는 기능</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <div class="feature-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="3" width="8" height="8" rx="1.5" />
                <rect x="13" y="3" width="8" height="8" rx="1.5" />
                <rect x="3" y="13" width="8" height="8" rx="1.5" />
                <path d="M17 13v8M13 17h8" stroke-linecap="round" />
              </svg>
            </div>
            <h3>스키마 시각화</h3>
            <p>테이블 구조, 컬럼 정의, 관계선을 인터랙티브 ERD로 표현합니다. 드래그·줌을 지원하며 대형 스키마에서도 구조를 빠르게 파악할 수 있습니다.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon indigo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M3 7h18M3 12h18M3 17h12" stroke-linecap="round" />
              </svg>
            </div>
            <h3>서비스별 구조 정리</h3>
            <p>워크스페이스 단위로 프로젝트를 분리하여 관리합니다. 팀별·서비스별 스키마를 독립적으로 유지하면서 통합 뷰를 제공합니다.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon violet">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M12 8v4l3 3" stroke-linecap="round" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <h3>마이그레이션 히스토리</h3>
            <p>모든 스키마 변경 이력을 시간 순으로 기록합니다. 변경 내용, 작성자, 위험도를 포함하여 감사 추적이 가능합니다.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon teal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M9 12l2 2 4-4" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
              </svg>
            </div>
            <h3>안전한 배포 워크플로우</h3>
            <p>마이그레이션 배포 전 위험도를 자동 분석하고 검토 단계를 제공합니다. 되돌리기 어려운 변경에 대한 경고를 표시합니다.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon amber">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round" />
              </svg>
            </div>
            <h3>팀 협업</h3>
            <p>역할 기반 접근 제어로 멤버 권한을 관리합니다. 스키마 변경 알림과 코멘트 기능으로 팀 내 커뮤니케이션을 지원합니다.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon slate">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
            <h3>Spring Boot 연동</h3>
            <p>Spring Boot Starter를 프로젝트에 추가하면 별도 설정 없이 모음과 연동됩니다. 기존 프로젝트에 즉시 적용 가능합니다.</p>
          </div>
        </div>
      </section>

      <!-- 왜 모음인가 섹션 -->
      <section class="section why">
        <div class="why-inner">
          <div class="section-label">차별점</div>
          <h2 class="section-title">왜 모음인가</h2>
          <div class="why-list">
            <div class="why-item">
              <div class="why-check">
                <svg viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
              <div>
                <strong>ERD와 실제 DB가 항상 일치합니다</strong>
                <p>수동으로 문서를 갱신할 필요 없습니다. 스키마 변경이 발생하면 ERD에 즉시 반영됩니다.</p>
              </div>
            </div>
            <div class="why-item">
              <div class="why-check">
                <svg viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
              <div>
                <strong>기존 인프라에 추가만 하면 됩니다</strong>
                <p>Spring Boot Starter 의존성 하나로 연동이 완료됩니다. 기존 코드를 변경하지 않습니다.</p>
              </div>
            </div>
            <div class="why-item">
              <div class="why-check">
                <svg viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
              <div>
                <strong>마이그레이션 실수를 구조적으로 방지합니다</strong>
                <p>위험도 분석과 검토 단계를 통해 잘못된 마이그레이션이 프로덕션에 반영되기 전에 차단합니다.</p>
              </div>
            </div>
            <div class="why-item">
              <div class="why-check">
                <svg viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>
              <div>
                <strong>팀 전체가 동일한 스키마 정보를 공유합니다</strong>
                <p>개발자, DBA, 팀 리더가 동일한 ERD를 기준으로 소통하며 정보 불일치를 줄입니다.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA 섹션 -->
      <section class="section cta-section">
        <div class="cta-inner">
          <h2 class="cta-title">지금 바로 스키마 관리를 시작하세요</h2>
          <p class="cta-desc">
            프로젝트를 등록하고 ERD를 생성하는 데 5분이면 충분합니다.
          </p>
          <div class="cta-group">
            <button class="btn-primary large" @click="goStart">무료로 시작하기</button>
            <button class="btn-ghost" @click="goDocs">문서 읽기 →</button>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";

const router = useRouter();

const goStart = () => router.push({ name: "projectList" });
const goDocs = () => router.push({ name: "docs" });
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #ffffff;
}

.intro-main {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 24px 80px;
}

/* 공통 섹션 */
.section {
  padding: 80px 0;
  border-bottom: 1px solid #f1f5f9;
}

.section:last-child {
  border-bottom: none;
}

.section-label {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #1d4ed8;
  background: #eff6ff;
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 16px;
}

.section-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.03em;
  margin: 0 0 16px;
  line-height: 1.3;
}

.section-desc {
  font-size: 0.93rem;
  color: #475569;
  line-height: 1.75;
  margin: 0 0 40px;
}

/* 히어로 */
.hero {
  text-align: center;
  padding-top: 96px;
  padding-bottom: 80px;
}

.hero-label {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #1d4ed8;
  background: #eff6ff;
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 20px;
}

.hero-headline {
  font-size: 2.8rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.04em;
  line-height: 1.18;
  margin: 0 0 20px;
}

.hero-sub {
  font-size: 1.02rem;
  color: #475569;
  line-height: 1.75;
  margin: 0 0 36px;
}

.hero-cta-group {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

/* 버튼 */
.btn-primary {
  padding: 10px 24px;
  background: #1d4ed8;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease;
}

.btn-primary:hover {
  background: #1e40af;
}

.btn-primary.large {
  padding: 12px 32px;
  font-size: 0.97rem;
}

.btn-secondary {
  padding: 10px 24px;
  background: #ffffff;
  color: #1d4ed8;
  border: 1.5px solid #bfdbfe;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.btn-secondary:hover {
  background: #eff6ff;
  border-color: #93c5fd;
}

.btn-ghost {
  padding: 12px 20px;
  background: transparent;
  color: #475569;
  border: none;
  font-size: 0.93rem;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.15s ease;
}

.btn-ghost:hover {
  color: #1d4ed8;
}

/* 문제 제기 */
.problem-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 32px;
}

.problem-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px;
}

.problem-icon {
  width: 36px;
  height: 36px;
  color: #64748b;
  margin-bottom: 14px;
}

.problem-icon svg {
  width: 100%;
  height: 100%;
}

.problem-card h3 {
  font-size: 0.93rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px;
}

.problem-card p {
  font-size: 0.83rem;
  color: #64748b;
  line-height: 1.65;
  margin: 0;
}

/* 해결 방식 */
.solution {
  background: #f8fafc;
  border-radius: 16px;
  padding: 60px;
  border-bottom: none;
  margin: 0;
}

.solution-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.solution-item {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.solution-num {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #1d4ed8;
  background: #dbeafe;
  padding: 3px 8px;
  border-radius: 4px;
  flex-shrink: 0;
  margin-top: 2px;
}

.solution-item strong {
  font-size: 0.93rem;
  font-weight: 700;
  color: #0f172a;
  display: block;
  margin-bottom: 4px;
}

.solution-item p {
  font-size: 0.83rem;
  color: #475569;
  line-height: 1.65;
  margin: 0;
}

/* 주요 기능 */
.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 32px;
}

.feature-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px;
  background: #ffffff;
  transition: box-shadow 0.15s ease;
}

.feature-card:hover {
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
}

.feature-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.feature-icon svg {
  width: 20px;
  height: 20px;
}

.feature-icon.blue { background: #dbeafe; color: #1d4ed8; }
.feature-icon.indigo { background: #e0e7ff; color: #4338ca; }
.feature-icon.violet { background: #ede9fe; color: #7c3aed; }
.feature-icon.teal { background: #ccfbf1; color: #0f766e; }
.feature-icon.amber { background: #fef3c7; color: #d97706; }
.feature-icon.slate { background: #f1f5f9; color: #475569; }

.feature-card h3 {
  font-size: 0.93rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px;
}

.feature-card p {
  font-size: 0.82rem;
  color: #64748b;
  line-height: 1.65;
  margin: 0;
}

/* 왜 모음인가 */
.why-inner {
  max-width: 640px;
}

.why-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 32px;
}

.why-item {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.why-check {
  width: 22px;
  height: 22px;
  background: #dbeafe;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
  color: #1d4ed8;
}

.why-check svg {
  width: 12px;
  height: 12px;
}

.why-item strong {
  font-size: 0.93rem;
  font-weight: 700;
  color: #0f172a;
  display: block;
  margin-bottom: 4px;
}

.why-item p {
  font-size: 0.83rem;
  color: #64748b;
  line-height: 1.65;
  margin: 0;
}

/* CTA 섹션 */
.cta-section {
  border-bottom: none;
}

.cta-inner {
  background: #0f172a;
  border-radius: 16px;
  padding: 60px 48px;
  text-align: center;
}

.cta-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #f8fafc;
  letter-spacing: -0.03em;
  margin: 0 0 12px;
}

.cta-desc {
  font-size: 0.93rem;
  color: #94a3b8;
  margin: 0 0 32px;
}

.cta-group {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
  align-items: center;
}

.cta-section .btn-ghost {
  color: #94a3b8;
}

.cta-section .btn-ghost:hover {
  color: #f8fafc;
}

/* 반응형 */
@media (max-width: 840px) {
  .problem-grid,
  .feature-grid {
    grid-template-columns: 1fr 1fr;
  }

  .solution {
    padding: 40px 24px;
  }

  .hero-headline {
    font-size: 2rem;
  }
}

@media (max-width: 640px) {
  .problem-grid,
  .feature-grid {
    grid-template-columns: 1fr;
  }

  .hero {
    padding-top: 60px;
  }

  .hero-headline {
    font-size: 1.7rem;
  }

  .section-title {
    font-size: 1.4rem;
  }

  .cta-inner {
    padding: 40px 24px;
  }
}
</style>
