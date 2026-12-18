# 2026-yu-ht-team05

연성대학교 Kirothon 5팀 프로젝트. 공공데이터포털의 병원 정보를 DB에 저장하고, 지역·진료과로 검색하는 웹 서비스입니다.

## 구성

| 영역 | 기술 | 위치 |
|---|---|---|
| 백엔드 API | Python, FastAPI, PyMySQL | `main.py`, `database.py` |
| 데이터 수집 | requests (건강보험심사평가원 병원정보 API) | `fetch_data.py` |
| DB | MySQL 8 (Docker, 호스트 포트 3308) | `docker-compose.yml` |
| 프론트엔드 | React, Vite | `frontend/` |

## API

| 경로 | 설명 |
|---|---|
| `GET /` | 서버 상태 확인 |
| `GET /hospitals` | 병원 10건 조회 |
| `GET /hospitals/search?region=부산&dept=내과` | 주소(지역)와 진료과명으로 검색, 최대 50건 |

## 실행 방법

### 1. DB

`.env`에 `DB_USER`, `DB_PASSWORD`를 설정합니다. 코드(`database.py`, `fetch_data.py`)는 `hosp_user` / `hosp_password`를 사용합니다.

```bash
docker compose up -d
```

테이블을 만듭니다. 저장소에 스키마 파일이 없어서 아래 SQL을 직접 실행해야 합니다.

```sql
CREATE TABLE hospitals (hosp_id VARCHAR(100) PRIMARY KEY, hosp_name VARCHAR(255), address VARCHAR(500), phone VARCHAR(50), sido_cd VARCHAR(10));
CREATE TABLE departments (dept_cd VARCHAR(10) PRIMARY KEY, dept_name VARCHAR(100));
CREATE TABLE hospital_departments (hosp_id VARCHAR(100), dept_cd VARCHAR(10), PRIMARY KEY (hosp_id, dept_cd));
```

### 2. 데이터 수집

```bash
pip install fastapi uvicorn pymysql requests cryptography
python fetch_data.py
```

### 3. 백엔드

```bash
uvicorn main:app --port 8000
```

`http://127.0.0.1:8000/docs`에서 API 문서를 볼 수 있습니다.

### 4. 프론트엔드

```bash
cd frontend
npm install
npm run dev
```

`http://127.0.0.1:5173`에 접속합니다. 프론트엔드는 `http://127.0.0.1:8000`의 백엔드를 호출합니다.

## 알려진 문제

- `fetch_data.py`는 서울·부산·경기를 요청하지만 실제로는 부산 병원 100건만 저장되었습니다. 원인은 확인하지 못했습니다.
- `fetch_data.py`, `test_api.py`에 공공데이터 API 키가 코드에 들어 있습니다. 키를 재발급하고 환경변수로 옮겨야 합니다.
