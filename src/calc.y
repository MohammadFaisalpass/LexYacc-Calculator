
%{
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

#define PI_VALUE 3.14159265358979323846

int yylex(void);
void yyerror(const char *s);

int angle_mode = 0; /* 0 = DEG, 1 = RAD */
%}

%define api.value.type {double}

%token NUMBER INVALID
%token SIN COS TAN ASIN ACOS ATAN
%token LOG LN SQRT ABS FACT
%token PI E
%token MODE_DEG MODE_RAD

%left '+' '-'
%left '*' '/'
%right UMINUS
%right '^'

%%

input:
      %empty
    | input line
    ;

line:
      '\n'
    | expression '\n' {
          printf("Result: %.10g\n", $1);
      }
    | MODE_DEG {
          angle_mode = 0;
      } expression '\n' {
          printf("Result: %.10g\n", $3);
      }
    | MODE_RAD {
          angle_mode = 1;
      } expression '\n' {
          printf("Result: %.10g\n", $3);
      }
    | error '\n' {
          yyerrok;
      }
    ;

expression:
      NUMBER
    | PI {
          $$ = PI_VALUE;
      }
    | E {
          $$ = 2.71828182845904523536;
      }
    | expression '+' expression {
          $$ = $1 + $3;
      }
    | expression '-' expression {
          $$ = $1 - $3;
      }
    | expression '*' expression {
          $$ = $1 * $3;
      }
    | expression '/' expression {
          if ($3 == 0) {
              printf("Error: Division by zero!\n");
              YYERROR;
          }
          $$ = $1 / $3;
      }
    | expression '^' expression {
          $$ = pow($1, $3);
          if (!isfinite($$)) {
              printf("Error: Invalid power operation!\n");
              YYERROR;
          }
      }
    | '-' expression %prec UMINUS {
          $$ = -$2;
      }
    | '(' expression ')' {
          $$ = $2;
      }
    | SIN '(' expression ')' {
          $$ = sin(angle_mode ? $3 : $3 * PI_VALUE / 180.0);
      }
    | COS '(' expression ')' {
          $$ = cos(angle_mode ? $3 : $3 * PI_VALUE / 180.0);
      }
    | TAN '(' expression ')' {
          $$ = tan(angle_mode ? $3 : $3 * PI_VALUE / 180.0);
      }
    | ASIN '(' expression ')' {
          if ($3 < -1 || $3 > 1) {
              printf("Error: Invalid inverse trigonometric input!\n");
              YYERROR;
          }
          $$ = asin($3);
          if (!angle_mode) $$ = $$ * 180.0 / PI_VALUE;
      }
    | ACOS '(' expression ')' {
          if ($3 < -1 || $3 > 1) {
              printf("Error: Invalid inverse trigonometric input!\n");
              YYERROR;
          }
          $$ = acos($3);
          if (!angle_mode) $$ = $$ * 180.0 / PI_VALUE;
      }
    | ATAN '(' expression ')' {
          $$ = atan($3);
          if (!angle_mode) $$ = $$ * 180.0 / PI_VALUE;
      }
    | LOG '(' expression ')' {
          if ($3 <= 0) {
              printf("Error: Log input must be positive!\n");
              YYERROR;
          }
          $$ = log10($3);
      }
    | LN '(' expression ')' {
          if ($3 <= 0) {
              printf("Error: Ln input must be positive!\n");
              YYERROR;
          }
          $$ = log($3);
      }
    | SQRT '(' expression ')' {
          if ($3 < 0) {
              printf("Error: Invalid square root input!\n");
              YYERROR;
          }
          $$ = sqrt($3);
      }
    | ABS '(' expression ')' {
          $$ = fabs($3);
      }
    | FACT '(' expression ')' {
          if ($3 < 0 || $3 > 170 || floor($3) != $3) {
              printf("Error: Invalid factorial input!\n");
              YYERROR;
          }
          $$ = tgamma($3 + 1);
      }
    | expression '!' {
          if ($1 < 0 || $1 > 170 || floor($1) != $1) {
              printf("Error: Invalid factorial input!\n");
              YYERROR;
          }
          $$ = tgamma($1 + 1);
      }
    ;

%%

void yyerror(const char *s)
{
    (void)s;
    printf("Error: Invalid expression.\n");
}

int main(void)
{
    printf("SCIENTIFIC CALCULATOR (Default: DEG)\n");
    printf("Supports: sin cos tan asin acos atan log ln sqrt abs factorial ^ pi e\n");
    return yyparse();
}
