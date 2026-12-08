%{
#include <stdio.h>
#include <stdlib.h>
int lexical_error = 0;
int yylex(void);
void yyerror(const char *s);
%}

%define api.value.type {double}

%token NUMBER
%token INVALID

%left '+' '-'
%left '*' '/'
%right UMINUS
%%

input:
      %empty
    | input line
    ;

line:
      '\n'
    | expression '\n' { printf("Result: %.2f\n", $1); }
    | error '\n' { yyerrok; }
    ;

expression:
      NUMBER
    | expression '+' expression { $$ = $1 + $3; }
    | expression '-' expression { $$ = $1 - $3; }
    | expression '*' expression { $$ = $1 * $3; }
    | expression '/' expression {
          if ($3 == 0) {
              printf("Error: Division by zero!\n");
              YYERROR;
          }
          $$ = $1 / $3;
      }
    | '-' expression %prec UMINUS { $$ = -$2; }
    | '(' expression ')' { $$ = $2; }
    ;

%%

void yyerror(const char *s)
{
    (void)s;

    if (lexical_error) {
        lexical_error = 0;
        return;
    }

    printf("Error: Invalid expression.\n");
}
int main(void)
{
    printf("LEX & YACC CALCULATOR\n");
    printf("Enter expression (Ctrl+C to exit)\n\n");
    return yyparse();
}
